import type {
  GitBlob,
  GitTreeEntry,
  GitTreeEntryIcon,
} from "./core.js";

type GitInspectionRef = "auto" | string;
type GitInspectionEmptyBehavior = "empty" | "error";

type GitInspectionTargetResolved = {
  commit: string;
  explicit_ref: boolean;
  requested_ref: GitInspectionRef;
  resolved_ref: string;
  state: "resolved";
};

type GitInspectionTargetEmpty = {
  explicit_ref: boolean;
  reason: "missing_ref" | "unborn";
  requested_ref: GitInspectionRef;
  resolved_ref: string | null;
  state: "empty";
};

type GitInspectionTarget = GitInspectionTargetResolved | GitInspectionTargetEmpty;

type GitInspectionProgressPhase =
|"resolving_ref"
|"reading_tree"
|"reading_blob"
|"enriching"
|"completed"
|"failed";

type GitInspectionProgressEvent = {
  commit?: string;
  emitted_at: string;
  error?: {
    code: string;
    message: string;
  };
  message: string;
  percent: number;
  phase: GitInspectionProgressPhase;
  repository_id: string;
  requested_ref: GitInspectionRef;
  resolved_ref?: string | null;
  source?: "blob" | "tree";
};

type GitTreeSnapshot = {
  empty: boolean;
  entries: GitTreeEntry[];
  path: string;
  target: GitInspectionTarget;
};

type GitDirectoryEntry = {
  icon?: GitTreeEntryIcon | null;
  kind: "dir" | "file";
  language?: string | null;
  line_count?: number;
  mode: string;
  name: string;
  object: string;
  path: string;
  size: number | null;
};

type GitDirectorySnapshot =
| {
  empty: boolean;
  entries: GitDirectoryEntry[];
  kind: "dir";
  parent_path: string | null;
  path: string;
  target: GitInspectionTarget;
}
| {
  empty: boolean;
  entry: GitDirectoryEntry;
  kind: "file";
  parent_path: string | null;
  path: string;
  target: GitInspectionTarget;
};

type GitFileSnapshot = {
  blob: GitBlob | null;
  empty: boolean;
  icon?: GitTreeEntryIcon | null;
  language?: string | null;
  line_count: number | null;
  parent_path: string | null;
  path: string;
  target: GitInspectionTarget;
  text: string | null;
};

export type {
  GitDirectoryEntry,
  GitDirectorySnapshot,
  GitFileSnapshot,
  GitInspectionEmptyBehavior,
  GitInspectionProgressEvent,
  GitInspectionProgressPhase,
  GitInspectionRef,
  GitInspectionTarget,
  GitInspectionTargetEmpty,
  GitInspectionTargetResolved,
  GitTreeSnapshot,
};
