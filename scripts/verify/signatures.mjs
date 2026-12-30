import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { createGitHost } from "../../dist/index.js";

const ALGORITHMS = [
  ["ed25519", []],
  ["rsa", ["-b", "3072"]],
  ["ecdsa", ["-b", "256"]],
];

function run(cwd, command, args, input) {
  return execFileSync(command, args, { cwd, encoding: "utf8", input, stdio: ["pipe", "pipe", "pipe"] }).trim();
}

function makeKey(root, name, extra, label = name) {
  const file = path.join(root, `key_${label}`);
  run(root, "ssh-keygen", ["-q", "-t", name, ...extra, "-N", "", "-C", `${name}@verify`, "-f", file]);
  return { file, publicKey: readFileSync(`${file}.pub`, "utf8").trim() };
}

function commit(repo, message, key) {
  const args = ["-c", "user.name=Verify", "-c", "user.email=verify@example.com"];
  if (key) args.push("-c", "gpg.format=ssh", "-c", `user.signingkey=${key.file}`);
  args.push("commit", "--allow-empty", "-q", "-m", message, ...(key ? ["-S"] : []));
  run(repo, "git", args);
  return run(repo, "git", ["rev-parse", "HEAD"]);
}

function tamper(repo, hash) {
  const object = run(repo, "git", ["cat-file", "commit", hash]).replace("\n\nsigned ", "\n\nforged ");
  writeFileSync(path.join(repo, "forged"), `${object}\n`);
  return run(repo, "git", ["hash-object", "-t", "commit", "-w", "forged"]);
}

async function main() {
  const root = mkdtempSync(path.join(os.tmpdir(), "git-host-signatures-"));
  try {
    const repo = path.join(root, "repo");
    run(root, "git", ["init", "-q", repo]);
    const keys = ALGORITHMS.map(([name, extra]) => ({ id: name, ...makeKey(root, name, extra) }));
    const stranger = makeKey(root, "ed25519", [], "stranger");
    const signed = keys.map((key) => [key.id, commit(repo, `signed ${key.id}`, key)]);
    const unsigned = commit(repo, "plain", null);
    const strangerHash = commit(repo, "signed stranger", { file: stranger.file });
    const forged = tamper(repo, signed[0][1]);

    const host = createGitHost({ resolveRepository: async() => ({ id: "verify", path: repo }) });
    const hashes = [...signed.map(([, hash]) => hash), unsigned, strangerHash, forged];
    const out = await host.verifyCommitSignatures("verify", hashes, keys.map(({ id, publicKey }) => ({ id, publicKey })));

    for (const [id, hash] of signed) assert.deepEqual(out[hash], { key_id: id, status: "verified" }, `${id} signature verifies`);
    assert.deepEqual(out[unsigned], { status: "unsigned" }, "an unsigned commit is unsigned");
    assert.deepEqual(out[strangerHash], { status: "unknown_key" }, "a key nobody registered is unknown");
    assert.deepEqual(out[forged], { status: "bad" }, "a changed message breaks the signature");
    console.log("signatures: ok");
  } finally {
    rmSync(root, { force: true, recursive: true });
  }
}

await main();
