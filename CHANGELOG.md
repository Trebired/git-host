# Changelog

## Unreleased

- A rejected SSH authentication now carries `method` in its audit event (`publickey`, `password`, `keyboard-interactive`, `none` or another), so an app can tell a password guess on the key-only server from the `none` probe every client sends first or an extra key it offers.
- Added `verifyCommitSignatures(repositoryId, hashes, keys)`. It checks SSH-signed commits (ed25519, RSA and ECDSA) against the public keys you pass and answers per commit `verified` with the matching key id, `unsigned`, `unknown_key` (another key, or a GPG or X.509 signature) or `bad`.
- A completed push over SSH or HTTP now carries `push` in its audit event: the refs it changed (`refUpdates`) and the commits it brought in (`commits`, up to 500, with author and committer email).

## 5.1.0

- Added `actions.workflowDirectory`, the exact repository-relative folder that holds workflow files, such as `.ci/actions`. Without it, workflows are read from `<workflowRoot>/workflows` as before, and a root from `resolveWorkflowRoot` still wins.

## 5.0.0

- Removed stars and watching. The forge no longer has `starRepository`, `unstarRepository`, `watchRepository`, `unwatchRepository` or `readSocialState`, the storage adapter no longer takes `social`, and the JSON API no longer answers `/social`, `/stars` or `/watch`. `GitForgeSocialState`, `GitForgeSocialStorage` and `ReadGitForgeRepositoryInput` are gone, `readOverview` takes only the repository id and its result has no `social` field, and the `star`, `unstar`, `watch` and `unwatch` activity kinds are gone.

## 4.0.1

- `readCommit` throws `commit_not_found` for a ref that names no commit, and the JSON API answers it with 404. It threw `git_command_failed` with git's raw `fatal: Needed a single revision`, so callers could not tell a missing commit from a broken repository.

## 4.0.0

- Removed language detection and tree formatting, which moved to `@trebired/code-insights`: `readLinguist`, `readRepositoryLinguist`, `readRepositoryAnalysis`, `nestTreeEntries`, `formatTreeAscii`, the `linguist`, `onLinguistProgress`, `ascii` and `nested` tree options, `includeLanguage` on `readFile`, the `linguist` JSON API action, and `createGitApiSocketServer`, which served only language scans.
- Removed the `linguist-js` dependency. Language scans no longer run inside the application process.

## 3.3.3

- Raised the dependency ranges to the current releases: `@trebired/logger-adapter` to `^0.8.2`, `@trebired/result` to `^1.4.1`, `@trebired/utils` to `^0.9.7`.
- The packaged Actions runner ships for Linux GNU only, x64 and arm64. The darwin builds are gone from the release matrix, so on macOS the runtime falls back to the TypeScript runner unless `runnerBinaryPath` names a binary.
- Moved the repository's own Code Discipline config to `@trebired/code-discipline` 8 and the named preset `@trebired/configs/code-discipline/preset_01` from `@trebired/configs` 0.6.0.

## 3.3.2

- Moved to `@trebired/logger-adapter` 0.6.0, which depends on `@trebired/logger` 3.0.0.
- Updated the shipped `.trebired/logger/config.ts` `forVersion` to `3.0.0`. The logger checks `forVersion` by major and minor version, so under `@trebired/logger` 3.0 the old `2.7.0` value failed the check and this package's log prefix was dropped.

## 3.3.1

- Changed the two Actions runner safety warnings, `actions.environment.inheritProcessEnv` enabled and a root runner without a uid drop or sandbox, to go through the forge's `logger` / `loggerAdapter` under the `actions.runner` group. They were written with `console.warn`, so an application routing git-host logs elsewhere still got them on the raw console, outside its log format.
- Changed the verification scripts and examples to print through `@trebired/logger-adapter` instead of `console` and `process.stdout`.

## 3.3.0

- Changed the `forVersion` check to pass the config object to `resolveForVersion()`, which `@trebired/utils` 0.9.0 requires. A config that does not declare `forVersion` as its first key now fails instead of loading.
- Updated the `@trebired/utils` dependency range to `^0.9.0`.
- Updated the shipped `.trebired/logger/config.ts` `forVersion` to `2.7.0` and the `@trebired/code-discipline` / `@trebired/configs` ranges to `^7.2.0` / `^0.4.0`. The logger config named an older release, so under `@trebired/logger` 2.7 the version check threw and this package's log prefix was dropped.

## 3.2.9

### Changed

- Moved the `@trebired/utils` dependency range from `^0.6.0` to `^0.8.0`, matching the rest of
  the `@trebired` packages. For 0.x versions those two ranges are disjoint (`>=0.6.0 <0.7.0` vs
  `>=0.8.0 <0.9.0`), so any project combining this package with one already on `^0.8.0`
  (`@trebired/frontend`, `@trebired/uploads`, `@trebired/env`, `@trebired/security`) resolved two
  copies of `@trebired/utils` — a hoisted 0.6.x alongside a nested 0.8.x — duplicating code and
  letting app-level imports of `@trebired/utils` silently resolve to a different copy than this
  package used internally. Nothing this package uses changed across those releases; the only
  breaking change in 0.8.0 was the env module moving to `@trebired/env`, which this package does
  not import.

## 3.2.8

- Updated the result dependency range to the current package release so consumers do not retain older nested logger-adapter installs.

## 3.2.7

- Updated the logger-adapter dependency so git host, forge, API, socket, SSH, and HTTP entry points do not emit duplicate package initialization logs.

## 3.2.6

- Removed dead `config.creator` from `package.json`.
- Updated shared utilities to `@trebired/utils@^0.6.0` and replaced the removed `readPackageIdentity()` with `readPackageJsonUrl()` + `readOrganizationIdentity()` + `packageSlug()`/`joinLogGroup()`. No change to exported metadata values.

## 3.2.3

- Updated shared utilities to `@trebired/utils@^0.4.4`.

All notable changes to `@trebired/git-host` will be documented here.

This project follows semantic versioning once published.

## 3.2.2

- Updated shared utilities to `@trebired/utils@^0.4.3`.
- Replaced local config normalization, value, time, and package metadata helpers with shared utilities.

## 3.2.0

- Updated the shared Trebired config dependency to `@trebired/configs@^0.1.2`.
- Added public `.trebired/git-host/config.ts` support through `@trebired/git-host/config`.
- Git forge actions runtime creation now merges configured runner and environment defaults before explicit caller options.

## 3.1.16

- Adopted the external `@trebired/configs` preset and updated Code Discipline tooling to `@trebired/code-discipline@^6.0.9`.

## 3.1.15

- Updated the Code Discipline devDependency and lockfile to public `@trebired/code-discipline@^5.5.2`.
## 3.1.14

- Adopted the shared Trebired Code Discipline preset so package configs only keep repo-specific policy.
- Updated the Code Discipline devDependency and lockfile to public `@trebired/code-discipline@^5.5.1`.

## 3.1.13

- Updated the package Code Discipline config to the platform-aligned rule set, including formatting, redundant path segment cleanup, removable comment checks, structural blank lines, and dry checks.
- Updated the Code Discipline devDependency and lockfile to the current public `@trebired/code-discipline@^5.3.0`.

## 3.1.12

- Refreshed package dependency ranges and lockfile state with `bun update` after adopting the `.trebired/code-discipline` structure.

## 3.1.11

- Moved Code Discipline config, alias-map state, generated tsconfig paths, and reports to `.trebired/code-discipline/`.
- Updated the `@trebired/code-discipline` devDependency to `^4.10.0`.

## 3.1.10

- Updated Code Discipline configuration to the `imports` rule with dead import removal enabled.
- Updated git-host log group metadata fallback so package-owned logs stay under the organization root when package metadata is unavailable.
- Updated internal package dependency ranges to the current published sibling releases.

## 3.1.9

- Picked up `@trebired/logger-adapter@0.2.11`, which fixes a dropped public export and a leaked internal type-alias import that this package's own consumer smoke test (`verify:pack`) caught.

## 3.1.8

- Fixed a broken published-package build: a fresh checkout has no committed `.code-discipline/generated/` output, and nothing regenerated it before `typecheck`/`build`, so every internal `#hash` import failed to resolve. `typecheck`, `build`, and the `build-runner` CI job now install dependencies and run `prepare:generated` first.
- Fixed a stale internal alias in `scripts/build/runner.mjs` left over from an earlier alias reassignment; it pointed at a module that had since moved.
- Standardized package metadata (author field, config-driven organization name, dropped the Node engine constraint) and migrated `.code-discipline/config.ts` to `defineCodeDisciplineConfig`.
- Normalized README structure and removed the license footer.
- Updated the `@trebired/code-discipline` devDependency to 4.8.0.

## 3.1.4

- Added package-owned organization metadata and derived git-host log groups from `package.json`.
- Updated internal package dependency ranges to the current sibling package releases.

## 3.1.3

- Removed dead test scripts and stale test commands from publish workflows and maintainer docs.

## 3.1.2

- Removed package test suites and banned committed `*.spec.ts`/`*.spec.tsx` files through Code Discipline.
- Added Code Discipline enforcement for hardcoded `trebired` strings outside package metadata.
- Migrated Code Discipline to `.code-discipline/config.ts` with alias-map sync output.
- Updated package-generated artifact ignores and internal package dependency ranges.

## 3.1.1

- Moved package-owned git-host logging under the `trebired.git-host` group root across core repository operations, HTTP/SSH transports, API handlers, forge runtime, sockets, and archive generation.

## 3.1.0

- Added `@trebired/result` as the touched backend API response outcome surface so internal host communication uses the shared Trebired result contract instead of package-local result wrappers.
- Enforced the current `@trebired/code-discipline` policy on the touched integration and packaging paths while keeping the public Git host runtime and APIs stable.
- Moved packaged Actions runner binaries into a package-owned `native/` sibling alongside `dist/`, matching the published binary layout pattern used by `@trebired/logger` and keeping runtime lookup aligned with the packed folder structure.
- Removed the unused browser and React integration layer so `@trebired/git-host` stays a backend/runtime package instead of carrying an internal frontend surface.

## 3.0.0

- **Security (breaking):** the Actions execution engine no longer spreads the embedding process's full `process.env` into workflow steps. Previously every step inherited the entire host environment, so any caller who could trigger a run could read (and echo) host process secrets, and those inherited values were not redacted from logs. Steps now run with a minimal, clean base env.
- Added a documented default passthrough allowlist needed for tooling to work  -  `PATH`, `HOME`, `LANG`, `LC_ALL`, `TZ`, `TERM` (plus the platform equivalents on Windows)  -  with everything else opt-in.
- Added `actions.environment` configuration: `passthrough` (additive allowlist of `process.env` keys), `baseEnv` (explicit key/value pairs), `sensitiveKeys` (key names whose resolved values are always masked), and `inheritProcessEnv` (explicit, warning-logged opt-in that reproduces the pre-3.0 full-inheritance behavior exactly).
- Extended output redaction so all values from the secrets map plus any `environment.sensitiveKeys` are masked in `step.output`/`job.output` event chunks, step output previews, and step summaries derived from step/action errors.
- Added off-by-default local-runner isolation hooks under `actions.localRunner`: `uid`/`gid` privilege drop (passed to `spawn` where supported), `execTimeoutMs` per-step wall-clock kill (SIGTERM → SIGKILL), and a `beforeSpawn(childSpec)` hook so callers can wrap the step shell in their own sandbox (bwrap/nsjail/container) without forking. Documented the local-runner trust boundary: it executes arbitrary code as the host user, so only trusted workflows should run on it.
- Added `createBubblewrapSandbox()`, a batteries-included `beforeSpawn` sandbox for Linux that wraps each step in `bwrap` with an isolated filesystem view (read-only system paths plus a writable job workspace), no network by default, and fresh pid/ipc/uts/user namespaces  -  configurable via `allowNetwork`, `roBind`, `bind`, `systemPaths`, and `bwrapPath`.
- Added a startup warning when the local runner would execute steps as root with no `localRunner.uid` drop and no `beforeSpawn` sandbox (workflow code would run as root on the host).
- Corrected the published package `license` metadata to `AGPL-3.0-only` to match the bundled `LICENSE`.

  **Migration:** if a workflow relied on an inherited host env variable, add it to `actions.environment.passthrough` (or `actions.environment.baseEnv`), or set `actions.environment.inheritProcessEnv: true` to restore the previous behavior.

## 2.2.0

- Added a GitHub-Actions-inspired workflow schema (`gha-subset-v1`) alongside the existing flat shell-step format: `on.workflow_dispatch.inputs`, `on.push.branches`/`tags`, top-level `env`/`permissions`/`concurrency`, and multiple `jobs` with `runs-on`, `needs`, `if`, `env`, and `strategy.matrix`, normalized and validated against an explicit supported subset. Old flat workflow files keep running unchanged.
- Added a scoped `${{ ... }}` expression engine covering `github.ref`/`ref_name`/`event_name`/`event.inputs.<name>`, `matrix.<name>`, `secrets.<name>`, `env.<name>`, `job.status`, and `needs.<job>.result`, usable in env values, `if`, shell commands, concurrency groups, and built-in `uses:` `with` values.
- Added multi-job scheduling with `needs` dependency ordering, matrix expansion into per-instance child jobs, and persisted job/step status per matrix instance, plus workflow `concurrency.group`/`cancel-in-progress` to block or cancel overlapping runs in the same group.
- Added named artifacts: `actions/upload-artifact@v4` and `actions/download-artifact@v4` store/retrieve files across jobs in the same run, with `artifact.uploaded`/`artifact.downloaded` run events for live UIs.
- Added `actions/publish-release-asset@v1`, a built-in step (no GitHub equivalent) that compresses a workspace path into a real `.tar.gz`/`.zip` and attaches it to an existing release as a downloadable `GitForgeReleaseAsset`, resolving the target release from `with.tag`, the run's `release_id`, or `github.ref_name`, and failing clearly if no release exists yet. Emits `release_asset.published`. Configurable via `actions.releaseAssetsRoot`, kept separate from per-run workspace storage so assets outlive run cleanup.
- Added built-in `uses:` adapters for `actions/checkout@v4`, `actions/setup-node@v4`, and `oven-sh/setup-bun@v2`, plus host-provided secrets that are merged into runtime env and expressions and redacted from streamed/persisted step output.
- Added repo-local `code-discipline` enforcement config with `.gitignore`-driven directory exclusion and explicit TypeScript, JavaScript, MJS, and Go source coverage for the git-host codebase.
- Refactored Actions runner internals into smaller `src/core/actions/*` modules (planner, expressions, normalize, redaction, artifacts, release assets, workspace) plus focused Go runner helpers, and split live linguist and workflow-run socket subscription handling into dedicated API modules.
- Moved build runner utilities under `scripts/build/`, refreshed package import metadata, and split shared type surfaces into smaller forge and React client modules while preserving the published backend/runtime package surface.

## 2.1.0

- Switched Actions workflow definitions to repository files discovered from `<workflowRoot>/workflows/*.yml`, with `.git-host` as the default root and configurable per-platform or per-repository overrides such as `.platform/workflows`.
- Moved the package source layout from `internal/` to a standard `src/` tree, updated build/export/packaging scripts to emit a flat `dist/` surface, and kept published package behavior compatible while removing the old internal source directory.
- Added a packaged Go-based Actions runner path plus npm-distributed runner binaries for Linux GNU and macOS targets, with publish automation that builds and verifies the binary matrix in GitHub Actions.
- Removed the published browser and React entrypoints from `@trebired/git-host` so the package ships as backend/runtime infrastructure rather than a frontend surface.
- Updated forge/runtime APIs, workflow discovery, packaging scripts, tests, and release documentation to match the backend/runtime packaging model and configurable workflow-root handling.

## 2.0.0

- Added a first-class repository Actions platform with repository-owned workflows, persistent workflow runs and step records, sequential shell-step execution, runner metadata, cancellation support, and exact ref/commit snapshot materialization for each run.
- Added live workflow run streaming over Socket.IO with persisted run events, stdout/stderr chunk capture, step lifecycle events, reconnect replay through sequence cursors, typed client helpers, React hooks, and repository Actions browser pages including run detail views.
- Expanded repository activity into reusable infrastructure that records normalized repository lifecycle events beyond releases, including push, pull, fetch, fork, social, and release activity with actor, source, summary, and event-specific metadata.
- Wired repository activity triggers into Actions so matching workflows can auto-enqueue from events such as `repository.push`, `release.create`, and `release.update`, while keeping workflow queueing and execution outside request handlers.
- Reorganized shared type surfaces, forge/API runtime modules, and tests to cover the broader platform model including transport-triggered activity, manual and automatic workflow runs, live sockets, replay, cancellation, sorting, permissions, and no-duplicate guarantees.

## 1.8.0

- Added host-owned archive ergonomics so callers can customize source archive filenames, outer root-directory naming, and generated archive URLs without changing repository identity or cache behavior.
- Added exported HTTP helpers for archive and uploaded release-asset downloads, including consistent content headers, redirect handling, and `HEAD` support for host-owned routes.
- Extended forge release asset transport support with typed asset links/downloads, optional host URL builders and openers, client helpers, browser links, and a reusable forge asset download route.
- Updated the README with default archive behavior, customization examples, and host-owned route patterns, and added coverage for filename customization, URL generation, response headers, and release asset downloads.

## 1.7.0

- Added first-class host-managed source archives for branches, tags, commits, and forge releases through SHA-resolved `zipball` and `tarball` download routes backed by `git archive`.
- Added streamed archive generation with deterministic commit-root folders, pluggable archive cache backends, filesystem cache support, TTL cleanup, structured archive error codes, and archive request/cache/generation audit logs.
- Extended release and tag API/browser models with automatic source archive links that stay distinct from uploaded release assets.

## 1.6.0

- Made package styling optional instead of required for frontend integration by adding `unstyled` support across the shared repository UI provider and browser pages.
- Added slot-based frontend skinning through `theme.classNames`, `theme.slots`, stable `data-slot` markers, and exported slot helpers so host apps can keep their own design system while reusing git-host structure.
- Added render-state component overrides for loading, error, and empty states through `GitRepositoryUiProvider`.
- Updated the README with explicit package structure plus app styling guidance and examples that do not depend on `@trebired/git-host/browser/styles.css`.

## 1.5.0

- Expanded the frontend ownership model across `@trebired/git-host/browser` and `@trebired/git-host/react` with a package-owned repository shell, route adapter system, diagnostics hooks, theme/token support, and shared UI provider state.
- Added reusable React repository components and action primitives such as `GitRepositoryShell`, `GitRepositoryHeader`, `GitRepositoryTabs`, `GitCommitList`, `GitReleaseList`, `GitForkList`, `GitTreeView`, `GitBlobView`, `GitBranchSelector`, `GitTagSelector`, and repository action buttons.
- Extended the browser entry to ship a broader first-class repository page surface including branches, tags, search, blame, compare, and richer release flows in addition to the existing overview/code/commits/releases/forks/activity pages.
- Added query dedupe/caching plus frontend diagnostics hooks for fetch, action, render, empty-state, and navigation observation.
- Updated the README with explicit frontend integration modes and thinner host-app examples.

## 1.4.0

- Added a new forge layer through `createGitForge()` with host-owned storage adapters for releases, forks, stars, watching, and repository activity timelines.
- Added `createGitForgeApiHandler()` plus new repository routes for overview, social state, releases, forks, fork sync, and activity while keeping the existing read-only JSON API stable.
- Extended the typed React client and hooks with forge reads and mutations, including optimistic star and watch helpers.
- Added `@trebired/git-host/browser` with reusable SSR-safe repository pages and bundled browser styles for overview, code, commits, releases, forks, and activity views.
- Added an in-memory forge storage adapter for tests, prototypes, and local embedding.

## 1.3.0

- Added a first-class repository inspection layer with `resolveInspectionTarget()`, `readTree()`, `readDirectory()`, `readFile()`, and `readRepositoryAnalysis()`.
- Added generic auto-ref resolution with safe empty/unborn repository handling for inspection calls, without assuming the repository default branch.
- Added nested-tree and ASCII-tree helpers through `nestTreeEntries()` and `formatTreeAscii()`.
- Added normalized high-level inspection progress events alongside the existing raw linguist progress stream.
- Added structured inspection result types for tree, directory, file, and repository analysis snapshots.

## 1.2.0

- Added package startup logs through package-specific `.initialize` groups such as `git-host.initialize`, `git-host.http.initialize`, `git-host.api.initialize`, and `git-host.ssh.initialize`.

## 1.1.0

- Switched package logger adaptation over to `@trebired/logger-adapter`.
- Added the `loggerAdapter(logger, event)` option across the logging entrypoints for callers who want exact control over the final emitted log structure.

## 1.0.0

- Marked `@trebired/git-host` as stable and bumped the package to `1.0.0`.
- Replaced the earlier live linguist scan streaming transport with Socket.IO through `createGitApiSocketServer()` and the typed `openLinguistSocket()` client helper.
- Promoted the current public API surface, including the core host, JSON API handler, smart HTTP and SSH transports, React client and hooks, and Socket.IO progress transport, as the first stable release contract.

## 0.2.0

- Added repository linguist analysis through `readLinguist()` with ref-based text blob inspection powered by `linguist-js`.
- Added live linguist progress reporting through `readLinguist(..., { onProgress })` and the initial API/client streaming support for long-running scans.
- Added optional tree entry enrichment for detected file languages and inline SVG icons from `material-icon-theme`.
- Added tag APIs for listing, reading, creating, and deleting tags.
- Added path- and ref-scoped commit history plus path-scoped diff filtering.
- Added blame, search, and archive reads for deeper repository inspection.
- Added merge, rebase, and cherry-pick start helpers to the core host API.
- Added JSON API routes, typed client methods, and React hooks for linguist, tags, blame, search, archive, and enriched tree reads.
- Added tests and README coverage for the expanded repository inspection surface.

## 0.1.0

- Added the initial `@trebired/git-host` package scaffold with publishable metadata, README, MIT license, contribution guide, and TypeScript build setup.
- Added a reusable core `createGitHost()` API for worktree-backed repositories with real Git CLI execution, repository summary reads, tree and blob inspection, commit and ref comparison reads, working-tree mutation helpers, branch operations, checkout, remote fetch/pull/push helpers, and per-repository mutation locking.
- Added `createGitHttpHandler()` for plain Node smart HTTP hosting with host-owned repository resolution and optional authorization hooks.
- Added `createGitSshServer()` for plain Node SSH Git hosting with host-owned public key authentication, repository resolution, authorization hooks, and Git-only command execution.
- Added `createGitApiHandler()` for plain Node JSON API routing over repository summaries, branches, commits, trees, blobs, and diffs.
- Added `@trebired/git-host/react` as an optional React companion with a typed JSON API client, provider, and headless data hooks.
- Added hosted transport identity and audit hook support for smart HTTP and SSH adapters.
- Added `checkoutRef()`, `readStagedFile()`, and `readUnstagedFile()` to the core host API for detached ref checkout and pre-commit file inspection.
- Added host-owned remote transport auth ergonomics for clone, fetch, pull, and push through `remoteCredentials`, `httpHeaders`, and `sshCommand` options.
- Added SSH key utilities for generation, normalization, comparison, and fingerprinting.
- Added `@trebired/logger`-style logger support across the main git-host entrypoints with optional verbose diagnostics.
- Added hosted repository config defaults so worktree-backed repositories can accept smart HTTP push updates through the checked-out branch.
- Added tests covering repository init, clone, summary reads, tree and blob reads, staged and unstaged file reads, commit detail reads, working-tree staging and commit flows, branch operations, checkout, detached ref checkout, ref comparison, fetch/pull/push helpers, authenticated HTTP remote sync, operation continue and abort, JSON API reads, smart HTTP clone/push, smart HTTP auth hooks, SSH clone/push, SSH audit hooks, locking, and path rejection.
- Initial public release.

- Standardized package metadata ordering and contributing guidance around the Trebired writing style.
