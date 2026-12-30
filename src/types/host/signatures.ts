type GitSigningKey = {
  id: string;
  publicKey: string;
};

type GitCommitSignatureStatus = "bad" | "unknown_key" | "unsigned" | "verified";

type GitCommitSignature = {
  key_id?: string;
  status: GitCommitSignatureStatus;
};

type GitPushRefUpdate = {
  new: string;
  old: string;
  ref: string;
};

type GitPushCommit = {
  author_email: string;
  committer_email: string;
  hash: string;
};

type GitPushContents = {
  commits: GitPushCommit[];
  refUpdates: GitPushRefUpdate[];
};

export type {
  GitCommitSignature,
  GitCommitSignatureStatus,
  GitPushCommit,
  GitPushContents,
  GitPushRefUpdate,
  GitSigningKey,
};
