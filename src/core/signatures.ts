import { createHash, createPublicKey, verify, type KeyObject } from "node:crypto";

import type { GitCommitSignature, GitRepositoryHandle, GitSigningKey } from "#14021226ec9b";
import { text } from "#62f869522d1f";
import { runGitBuffer } from "./run_git.js";

type SshReader = { buffer: Buffer; offset: number };

type KnownSigningKey = { id: string; key: KeyObject };

type ParsedSshSignature = {
  hashAlgorithm: string;
  namespace: string;
  publicKey: Buffer;
  reserved: Buffer;
  signature: Buffer;
  signatureType: string;
};

const SSHSIG_MAGIC = Buffer.from("SSHSIG");
const SSH_SIGNATURE_BEGIN = "-----BEGIN SSH SIGNATURE-----";
const SSH_SIGNATURE_END = "-----END SSH SIGNATURE-----";
const HASH_PATTERN = /^[0-9a-f]{40}([0-9a-f]{24})?$/;
const EC_CURVES: Record<string, {crv:string;digest:string;size:number}> = {
  nistp256: { crv: "P-256", digest: "sha256", size: 32 },
  nistp384: { crv: "P-384", digest: "sha384", size: 48 },
  nistp521: { crv: "P-521", digest: "sha512", size: 66 },
};

function readUint32(reader: SshReader) {
  if (reader.offset + 4 > reader.buffer.length) throw new Error("ssh-truncated");
  const value = reader.buffer.readUInt32BE(reader.offset);
  reader.offset += 4;
  return value;
}

function readString(reader: SshReader) {
  const length = readUint32(reader);
  if (reader.offset + length > reader.buffer.length) throw new Error("ssh-truncated");
  const value = reader.buffer.subarray(reader.offset, reader.offset + length);
  reader.offset += length;
  return value;
}

function sshString(value: Buffer | string) {
  const data = Buffer.isBuffer(value) ? value : Buffer.from(value);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  return Buffer.concat([length, data]);
}

function base64Url(value: Buffer) {
  return value.toString("base64url");
}

function unsignedInteger(value: Buffer) {
  let start = 0;
  while (start < value.length - 1 && value[start] === 0) start += 1;
  return value.subarray(start);
}

function keyFromBlob(blob: Buffer): KeyObject | null {
  const reader = { buffer: blob, offset: 0 };
  const type = readString(reader).toString();
  if (type === "ssh-ed25519") {
    const point = readString(reader);
    return createPublicKey({ format: "jwk", key: { crv: "Ed25519", kty: "OKP", x: base64Url(point) } });
  }
  if (type === "ssh-rsa") {
    const exponent = unsignedInteger(readString(reader));
    const modulus = unsignedInteger(readString(reader));
    return createPublicKey({ format: "jwk", key: { e: base64Url(exponent), kty: "RSA", n: base64Url(modulus) } });
  }
  if (type.startsWith("ecdsa-sha2-")) {
    const curve = EC_CURVES[readString(reader).toString()];
    const point = readString(reader);
    if (!curve || point[0] !== 4) return null;
    const half = (point.length - 1) / 2;
    return createPublicKey({
        format: "jwk",
        key: { crv: curve.crv, kty: "EC", x: base64Url(point.subarray(1, 1 + half)), y: base64Url(point.subarray(1 + half)) },
    });
  }
  return null;
}

function publicKeyBlob(publicKey: string) {
  const body = text(publicKey).split(/\s+/)[1] || "";
  return Buffer.from(body, "base64");
}

function indexSigningKeys(keys: GitSigningKey[]) {
  const index = new Map<string, KnownSigningKey>();
  for (const entry of Array.isArray(keys) ? keys : []) {
    try {
      const blob = publicKeyBlob(entry.publicKey);
      const key = blob.length ? keyFromBlob(blob) : null;
      if (key && text(entry.id)) index.set(blob.toString("base64"), { id: text(entry.id), key });
    } catch {}
  }
  return index;
}

function parseSshSignature(armored: string): ParsedSshSignature | null {
  const start = armored.indexOf(SSH_SIGNATURE_BEGIN);
  const end = armored.indexOf(SSH_SIGNATURE_END);
  if (start < 0 || end < start) return null;
  const body = armored.slice(start + SSH_SIGNATURE_BEGIN.length, end).replace(/\s+/g, "");
  const blob = Buffer.from(body, "base64");
  if (!blob.subarray(0, SSHSIG_MAGIC.length).equals(SSHSIG_MAGIC)) return null;
  const reader = { buffer: blob, offset: SSHSIG_MAGIC.length };
  if (readUint32(reader) !== 1) return null;
  const publicKey = readString(reader);
  const namespace = readString(reader).toString();
  const reserved = readString(reader);
  const hashAlgorithm = readString(reader).toString();
  const signatureReader = { buffer: readString(reader), offset: 0 };
  const signatureType = readString(signatureReader).toString();
  const signature = readString(signatureReader);
  return { hashAlgorithm, namespace, publicKey, reserved, signature, signatureType };
}

function ecdsaSignature(signature: Buffer, size: number) {
  const reader = { buffer: signature, offset: 0 };
  const pad = (value: Buffer) => {
    const trimmed = unsignedInteger(value);
    return Buffer.concat([Buffer.alloc(Math.max(0, size - trimmed.length)), trimmed]);
  };
  return Buffer.concat([pad(readString(reader)), pad(readString(reader))]);
}

function signatureMatches(parsed: ParsedSshSignature, key: KeyObject, payload: Buffer) {
  if (parsed.hashAlgorithm !== "sha256" && parsed.hashAlgorithm !== "sha512") return false;
  const signed = Buffer.concat([
      SSHSIG_MAGIC,
      sshString(parsed.namespace),
      sshString(parsed.reserved),
      sshString(parsed.hashAlgorithm),
      sshString(createHash(parsed.hashAlgorithm).update(payload).digest()),
  ]);
  const type = parsed.signatureType;
  if (type === "ssh-ed25519") return verify(null, signed, key, parsed.signature);
  if (type === "rsa-sha2-512") return verify("sha512", signed, key, parsed.signature);
  if (type === "rsa-sha2-256") return verify("sha256", signed, key, parsed.signature);
  const curve = type.startsWith("ecdsa-sha2-") ? EC_CURVES[type.slice("ecdsa-sha2-".length)] : null;
  if (!curve) return false;
  return verify(curve.digest, signed, { dsaEncoding: "ieee-p1363", key }, ecdsaSignature(parsed.signature, curve.size));
}

function splitCommitSignature(object: Buffer) {
  const raw = object.toString("latin1");
  const headerEnd = raw.indexOf("\n\n");
  const headers = (headerEnd < 0 ? raw : raw.slice(0, headerEnd)).split("\n");
  const kept: string[] = [];
  const signature: string[] = [];
  let inSignature = false;
  for (const line of headers) {
    if (inSignature && line.startsWith(" ")) {
      signature.push(line.slice(1));
      continue;
    }
    inSignature = line.startsWith("gpgsig ") || line.startsWith("gpgsig-sha256 ");
    if (inSignature) signature.push(line.slice(line.indexOf(" ") + 1));
    else kept.push(line);
  }
  if (!signature.length) return null;
  const rest = headerEnd < 0 ? "" : raw.slice(headerEnd);
  return { armored: signature.join("\n"), payload: Buffer.from(kept.join("\n") + rest, "latin1") };
}

function verifyCommitObject(object: Buffer, keys: Map<string, KnownSigningKey>): GitCommitSignature {
  const split = splitCommitSignature(object);
  if (!split) return { status: "unsigned" };
  let parsed: ParsedSshSignature | null = null;
  try {
    parsed = parseSshSignature(split.armored);
  } catch {
    return { status: "bad" };
  }
  if (!parsed) return { status: "unknown_key" };
  const known = keys.get(parsed.publicKey.toString("base64"));
  if (!known) return { status: "unknown_key" };
  if (parsed.namespace !== "git") return { status: "bad" };
  try {
    return signatureMatches(parsed, known.key, split.payload)
    ? { key_id: known.id, status: "verified" }
    : { status: "bad" };
  } catch {
    return { status: "bad" };
  }
}

function readBatchObjects(output: Buffer) {
  const objects = new Map<string, Buffer>();
  let offset = 0;
  while (offset < output.length) {
    const lineEnd = output.indexOf(0x0a, offset);
    if (lineEnd < 0) break;
    const [hash, type, sizeText] = output.subarray(offset, lineEnd).toString().split(" ");
    offset = lineEnd + 1;
    if (type === "missing" || !sizeText) continue;
    const size = Number(sizeText);
    if (type === "commit") objects.set(hash, output.subarray(offset, offset + size));
    offset += size + 1;
  }
  return objects;
}

async function verifyRepositoryCommitSignatures(
  repository: GitRepositoryHandle,
  hashesInput: string[],
  keysInput: GitSigningKey[],
): Promise<Record<string, GitCommitSignature>> {
  const hashes = [...new Set((Array.isArray(hashesInput) ? hashesInput : []).map((hash) => text(hash).toLowerCase()))]
  .filter((hash) => HASH_PATTERN.test(hash));
  if (!hashes.length) return {};
  const res = await runGitBuffer(["cat-file", "--batch"], {
      cwd: repository.path,
      stdin: Buffer.from(`${hashes.join("\n")}\n`),
  });
  if (!res.ok) return {};
  const objects = readBatchObjects(res.stdout);
  const keys = indexSigningKeys(keysInput);
  const out: Record<string, GitCommitSignature> = {};
  for (const hash of hashes) {
    const object = objects.get(hash);
    if (object) out[hash] = verifyCommitObject(object, keys);
  }
  return out;
}

export { verifyRepositoryCommitSignatures };
