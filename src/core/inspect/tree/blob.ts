import { GitHostError } from "#8974ac53d713";
import type {
  GitBlob,
  GitRepositoryHandle,
  GitTreeEntry,
} from "#14021226ec9b";
import { normalizeRepositoryRelativePath } from "#390741ebf5ab";
import { text } from "#62f869522d1f";
import { resolveTreeEntryIcon } from "#2ebf9ed6336f";
import { readRepositoryTreeEntries } from "./entries.js";
import { runGit, runGitBuffer } from "#96b00569f1f4";
import { assertRepositoryReady, decodeBlobContent } from "#61bf255baf35";

async function listRepositoryTree(
  repository: GitRepositoryHandle,
  options: {
    icons?: boolean;
    path?: string;
    recursive?: boolean;
    ref?: string;
  } = {},
): Promise<GitTreeEntry[]> {
  await assertRepositoryReady(repository);
  const ref = text(options.ref, "HEAD");
  const entries = await readRepositoryTreeEntries(repository, {
      path: options.path,
      recursive: options.recursive,
      ref,
  });
  if (options.icons !== true) return entries;
  return entries.map((entry) => ({ ...entry, icon: resolveTreeEntryIcon(entry) }));
}

async function readRepositoryBlob(
  repository: GitRepositoryHandle,
  options: {
    path?: string;
    ref?: string;
  },
): Promise<GitBlob> {
  await assertRepositoryReady(repository);
  const ref = text(options && options.ref, "HEAD");
  const blobPath = normalizeRepositoryRelativePath(options && options.path);
  const objectSpec = `${ref}:${blobPath}`;

  const [revRes, typeRes, sizeRes, contentRes] = await Promise.all([
      runGit(["rev-parse", "--verify", objectSpec], { cwd: repository.path }),
      runGit(["cat-file", "-t", objectSpec], { cwd: repository.path }),
      runGit(["cat-file", "-s", objectSpec], { cwd: repository.path }),
      runGitBuffer(["show", objectSpec], { cwd: repository.path }),
  ]);

  if (!revRes.ok) {
    throw new GitHostError("path_not_found", text(revRes.stderr, "Blob does not exist."), {
        path: blobPath,
        ref,
        repositoryId: repository.id,
    });
  }
  if (!typeRes.ok || text(typeRes.stdout) !== "blob") {
    throw new GitHostError("path_not_blob", text(typeRes.stderr, "Requested path is not a blob."), {
        path: blobPath,
        ref,
        repositoryId: repository.id,
    });
  }
  if (!sizeRes.ok) {
    throw new GitHostError("git_command_failed", text(sizeRes.stderr, "Failed to read blob size."), {
        path: blobPath,
        ref,
        repositoryId: repository.id,
    });
  }
  if (!contentRes.ok) {
    throw new GitHostError("git_command_failed", text(contentRes.stderr, "Failed to read blob content."), {
        path: blobPath,
        ref,
        repositoryId: repository.id,
    });
  }

  return {
    object: text(revRes.stdout),
    path: blobPath,
    ref,
    size: Number(text(sizeRes.stdout)) || 0,
    ...decodeBlobContent(contentRes.stdout),
  };
}

export { listRepositoryTree, readRepositoryBlob, readRepositoryTreeEntries };
