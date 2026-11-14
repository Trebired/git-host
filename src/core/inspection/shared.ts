import type {
  GitInspectionEmptyBehavior,
  GitInspectionProgressEvent,
  GitInspectionProgressPhase,
  GitInspectionRef,
  GitInspectionTarget,
  GitRepositoryHandle,
  MaybePromise,
} from "#14021226ec9b";
import { normalizeOptionalRepositoryRelativePath } from "#390741ebf5ab";
import { text } from "#62f869522d1f";

type InspectionProgressCallback = (event: GitInspectionProgressEvent) => MaybePromise<void>;

type InspectionProgressReporter = {
  emit: (
    phase: GitInspectionProgressPhase,
    update?: Partial<Omit<GitInspectionProgressEvent, "emitted_at"|"phase"|"repository_id"|"requested_ref">>,
  ) => Promise<void>;
};

const normalizeInspectionPath = normalizeOptionalRepositoryRelativePath;

function normalizeInspectionRef(value: unknown): GitInspectionRef {
  const raw = text(value);
  return raw || "auto";
}

function isExplicitInspectionRef(ref: GitInspectionRef): boolean {
  return text(ref) !== "auto";
}

function resolveEmptyBehavior(value: unknown, explicitRef: boolean): GitInspectionEmptyBehavior {
  const normalized = text(value);
  if (normalized === "error" || normalized === "empty") return normalized;
  return explicitRef ? "error" : "empty";
}

function inspectionSnapshotRef(target: GitInspectionTarget): string {
  if (target.state === "resolved") return target.resolved_ref;
  return target.resolved_ref || (target.requested_ref === "auto" ? "HEAD" : target.requested_ref);
}

function countTextLines(content: string): number {
  if (!content) return 0;
  return content.split(/\r?\n/).length;
}

function getParentPath(pathInput: string): string | null {
  const normalized = normalizeInspectionPath(pathInput);
  if (!normalized) return null;
  const parts = normalized.split("/").filter(Boolean);
  parts.pop();
  return parts.length ? parts.join("/") : "";
}

function createInspectionProgressReporter(
  repository: GitRepositoryHandle,
  requestedRef: GitInspectionRef,
  onProgress?: InspectionProgressCallback,
): InspectionProgressReporter {
  const callback = typeof onProgress === "function" ? onProgress : null;

  return {
    async emit(phase, update = {}) {
      if (!callback) return;

      await callback({
          commit: typeof update.commit === "string" ? update.commit : undefined,
          emitted_at: new Date().toISOString(),
          error: update.error,
          message: text(update.message, phase),
          percent: Number.isFinite(Number(update.percent)) ? Math.max(0, Math.min(100, Number(update.percent) || 0)) : 0,
          phase,
          repository_id: repository.id,
          requested_ref: requestedRef,
          resolved_ref: update.resolved_ref === undefined ? undefined : update.resolved_ref,
          source: update.source,
      });
    },
  };
}

export {
  countTextLines,
  createInspectionProgressReporter,
  getParentPath,
  inspectionSnapshotRef,
  isExplicitInspectionRef,
  normalizeInspectionPath,
  normalizeInspectionRef,
  resolveEmptyBehavior,
};
export type { InspectionProgressReporter };
