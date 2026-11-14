import type {
  GitDirectoryEntry,
  GitTreeEntry,
} from "#14021226ec9b";

function toTreeNodeKind(entry: GitTreeEntry): "dir" | "file" {
  return entry.type === "tree" ? "dir" : "file";
}

function normalizeTreeEntryBase(entry: GitTreeEntry) {
  return {
    icon: entry.icon ?? null,
    kind: toTreeNodeKind(entry),
    language: entry.language ?? null,
    mode: entry.mode,
    name: entry.name,
    object: entry.object,
    path: entry.path,
    size: entry.size,
  };
}

const normalizeDirectoryEntry: (entry: GitTreeEntry) => GitDirectoryEntry =
normalizeTreeEntryBase;

export { normalizeDirectoryEntry };
