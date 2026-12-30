import type {
  DiffOptions,
  GitHost,
  ListTreeOptions,
  OpenArchiveOptions,
  ReadDirectoryOptions,
  ReadFileOptions,
  ReadArchiveOptions,
  ReadBlameOptions,
  ReadBlobOptions,
  ReadTreeOptions,
  ResolveInspectionTargetOptions,
  SearchRepositoryOptions,
  ResolveArchiveOptions,
  GitSigningKey,
} from "#14021226ec9b";
import { verifyRepositoryCommitSignatures } from "#gxfc63pd3q34";
import {
  listRepositoryTree,
  readRepositoryBlame,
  readRepositoryBlob,
  readRepositoryCommit,
  readRepositoryCompare,
  searchRepository,
} from "#632ac808a058";
import {
  readRepositoryDirectory,
  readRepositoryFile,
  readRepositoryTree,
  resolveRepositoryInspectionTarget,
} from "#a62e56e1fef5";
import type { GitHostMethodContext } from "./shared.js";

function createContentMethods(context: GitHostMethodContext): Pick<
GitHost,
|"diff"
|"listTree"
|"openArchive"
|"readArchive"
|"readBlame"
|"readBlob"
|"readCommit"
|"readDirectory"
|"readFile"
|"readTree"
|"resolveArchive"
|"resolveArchiveLinks"
|"resolveInspectionTarget"
|"search"
|"verifyCommitSignatures"
> {
  const { archiveService, resolveRepository } = context;

  return {
    async listTree(repositoryId: string, treeOptions: ListTreeOptions = {}) {
      const repository = await resolveRepository(repositoryId);
      return await listRepositoryTree(repository, treeOptions);
    },

    async readBlob(repositoryId: string, blobOptions: ReadBlobOptions) {
      const repository = await resolveRepository(repositoryId);
      return await readRepositoryBlob(repository, blobOptions);
    },

    async readCommit(repositoryId: string, commitRef: string) {
      const repository = await resolveRepository(repositoryId);
      return await readRepositoryCommit(repository, commitRef);
    },

    async verifyCommitSignatures(repositoryId: string, hashes: string[], keys: GitSigningKey[]) {
      const repository = await resolveRepository(repositoryId);
      return await verifyRepositoryCommitSignatures(repository, hashes, keys);
    },

    async readBlame(repositoryId: string, blameOptions: ReadBlameOptions) {
      const repository = await resolveRepository(repositoryId);
      return await readRepositoryBlame(repository, blameOptions);
    },

    async openArchive(repositoryId: string, archiveOptions: OpenArchiveOptions = {}) {
      const repository = await resolveRepository(repositoryId);
      return await archiveService.open(repository, archiveOptions);
    },

    async readArchive(repositoryId: string, archiveOptions: ReadArchiveOptions = {}) {
      const repository = await resolveRepository(repositoryId);
      return await archiveService.read(repository, archiveOptions);
    },

    async resolveArchive(repositoryId: string, archiveOptions: ResolveArchiveOptions = {}) {
      const repository = await resolveRepository(repositoryId);
      return await archiveService.resolve(repository, archiveOptions);
    },

    resolveArchiveLinks(repositoryKey: string, input = {}) {
      return archiveService.resolveLinks(repositoryKey, input);
    },

    async resolveInspectionTarget(repositoryId: string, inspectionOptions: ResolveInspectionTargetOptions = {}) {
      const repository = await resolveRepository(repositoryId);
      return await resolveRepositoryInspectionTarget(repository, inspectionOptions);
    },

    async readTree(repositoryId: string, treeOptions: ReadTreeOptions = {}) {
      const repository = await resolveRepository(repositoryId);
      return await readRepositoryTree(repository, treeOptions);
    },

    async readDirectory(repositoryId: string, directoryOptions: ReadDirectoryOptions = {}) {
      const repository = await resolveRepository(repositoryId);
      return await readRepositoryDirectory(repository, directoryOptions);
    },

    async readFile(repositoryId: string, fileOptions: ReadFileOptions) {
      const repository = await resolveRepository(repositoryId);
      return await readRepositoryFile(repository, fileOptions);
    },

    async diff(repositoryId: string, diffOptions: DiffOptions) {
      const repository = await resolveRepository(repositoryId);
      return await readRepositoryCompare(repository, diffOptions);
    },

    async search(repositoryId: string, searchOptions: SearchRepositoryOptions) {
      const repository = await resolveRepository(repositoryId);
      return await searchRepository(repository, searchOptions);
    },
  };
}

export { createContentMethods };
