import type { GitPushContents, GitPushRefUpdate } from "#14021226ec9b";
import { runGit } from "./run_git.js";

type GitRefTips = Map<string, string>;

const ZERO_HASH = "0000000000000000000000000000000000000000";
const PUSH_COMMIT_LIMIT = 500;

async function readRefTips(cwd: string): Promise<GitRefTips|null> {
  const res = await runGit(["for-each-ref", "--format=%(objectname) %(refname)"], { cwd });
  if (!res.ok) return null;
  const tips: GitRefTips = new Map();
  for (const line of res.stdout.split("\n")) {
    const [hash, ref] = line.trim().split(" ");
    if (hash && ref) tips.set(ref, hash);
  }
  return tips;
}

function diffRefTips(before: GitRefTips, after: GitRefTips): GitPushRefUpdate[] {
  const refs = new Set([...before.keys(), ...after.keys()]);
  const updates: GitPushRefUpdate[] = [];
  for (const ref of refs) {
    const old = before.get(ref) || ZERO_HASH;
    const next = after.get(ref) || ZERO_HASH;
    if (old !== next) updates.push({ new: next, old, ref });
  }
  return updates;
}

async function readPushedCommits(cwd: string, before: GitRefTips, updates: GitPushRefUpdate[]) {
  const tips = [...new Set(updates.map((update) => update.new).filter((hash) => hash !== ZERO_HASH))];
  if (!tips.length) return [];
  const known = [...new Set(before.values())];
  const res = await runGit(["log", "--stdin", `-n${PUSH_COMMIT_LIMIT}`, "--format=%H%x1f%ae%x1f%ce"], {
      cwd,
      stdinText: [...tips, ...(known.length ? ["--not", ...known] : [])].join("\n") + "\n",
  });
  if (!res.ok) return [];
  return res.stdout.split("\n").filter(Boolean).map((line) => {
      const [hash, authorEmail, committerEmail] = line.split("\u001f");
      return { author_email: authorEmail || "", committer_email: committerEmail || "", hash: hash || "" };
  }).filter((commit) => commit.hash);
}

async function readPushContents(cwd: string, before: GitRefTips | null): Promise<GitPushContents|undefined> {
  if (!before) return undefined;
  const after = await readRefTips(cwd);
  if (!after) return undefined;
  const refUpdates = diffRefTips(before, after);
  if (!refUpdates.length) return undefined;
  return { commits: await readPushedCommits(cwd, before, refUpdates), refUpdates };
}

export { readPushContents, readRefTips };
export type { GitRefTips };
