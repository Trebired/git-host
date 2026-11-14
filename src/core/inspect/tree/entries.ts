import { GitHostError } from "#8974ac53d713";
import type { GitRepositoryHandle, GitTreeEntry } from "#14021226ec9b";
import { normalizeRepositoryRelativePath } from "#390741ebf5ab";
import { text } from "#62f869522d1f";
import { runGitBuffer } from "#96b00569f1f4";
import { parseLsTreeBuffer } from "#61bf255baf35";

async function readRepositoryTreeEntries(
  repository: GitRepositoryHandle,
  options: { path?: string; recursive?: boolean; ref?: string } = {},
): Promise<GitTreeEntry[]> {
  const ref = text(options.ref, "HEAD");
  const treePath = options.path
  ? normalizeRepositoryRelativePath(options.path)
  : "";
  const args = ["ls-tree", "-z", "-l"];
  if (options.recursive === true) args.push("-r");
  args.push(treePath ? `${ref}:${treePath}` : ref);
  const treeRes = await runGitBuffer(args, { cwd: repository.path });
  if (treeRes.ok) return parseLsTreeBuffer(treeRes.stdout, treePath);
  if (treePath) {
    const fallbackRes = await runGitBuffer(
      ["ls-tree", "-z", "-l", ref, "--", treePath],
      { cwd: repository.path },
    );
    if (fallbackRes.ok) return parseLsTreeBuffer(fallbackRes.stdout, "");
  }
  throw new GitHostError(
    "git_command_failed",
    text(treeRes.stderr, "Failed to read repository tree."),
    {
      path: treePath,
      ref,
      repositoryId: repository.id,
    },
  );
}

export { readRepositoryTreeEntries };
