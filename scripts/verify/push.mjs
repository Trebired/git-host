import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import { mkdtempSync, rmSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

import { createGitHttpHandler } from "../../dist/index.js";

function git(cwd, args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
}

const execFileAsync = promisify(execFile);

async function push(cwd, url) {
  await execFileAsync("git", ["push", "-q", url, "main"], { cwd });
}

function commit(repo, message, email) {
  git(repo, ["-c", "user.name=Verify", "-c", `user.email=${email}`, "commit", "--allow-empty", "-q", "-m", message]);
  return git(repo, ["rev-parse", "HEAD"]);
}

function waitForPush(events) {
  return new Promise((resolve, reject) => {
      const started = Date.now();
      const poll = () => {
        const event = events.find((entry) => entry.push);
        if (event) return resolve(event);
        if (Date.now() - started > 5000) return reject(new Error("no push audit event"));
        setTimeout(poll, 20);
      };
      poll();
  });
}

async function main() {
  const root = mkdtempSync(path.join(os.tmpdir(), "git-host-push-"));
  const events = [];
  const server = http.createServer(createGitHttpHandler({
        authorize: async() => ({ allowed: true, remoteUser: "verify" }),
        basePath: "/git",
        onAuditEvent: (event) => { events.push(event); },
        resolveRepository: async() => ({ repository: { id: "verify", path: path.join(root, "remote.git") }, repositoryKey: "verify" }),
  }));
  try {
    git(root, ["init", "-q", "--bare", "remote.git"]);
    git(root, ["init", "-q", "-b", "main", "local"]);
    const local = path.join(root, "local");
    const first = commit(local, "first", "alice@example.com");
    const second = commit(local, "second", "bob@example.com");
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const url = `http://127.0.0.1:${server.address().port}/git/verify.git`;
    await push(local, url);
    const event = await waitForPush(events);
    assert.deepEqual(event.push.refUpdates.map((update) => update.ref), ["refs/heads/main"], "the pushed branch is reported");
    assert.deepEqual(event.push.commits.map((entry) => [entry.hash, entry.author_email]), [
        [second, "bob@example.com"],
        [first, "alice@example.com"],
      ], "both new commits are reported with their author email");

    events.length = 0;
    const third = commit(local, "third", "carol@example.com");
    await push(local, url);
    const next = await waitForPush(events);
    assert.deepEqual(next.push.commits.map((entry) => entry.hash), [third], "a second push reports only what it added");
    console.log("push: ok");
  } finally {
    server.close();
    rmSync(root, { force: true, recursive: true });
  }
}

await main();
