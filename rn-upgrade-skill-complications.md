# RN upgrade skill: outside sources and edge cases

Found while running `.agents/skills/upgrade-rn-version/SKILL.md` for 0.88, and while writing the simplified `.claude/skills/add-rn-version/SKILL.md`. These are the places where the full skill depends on something outside the working tree, or where it is ambiguous enough to stall an agent.

## 1. Git remotes and "merged"

- **The skill never says which remote or branch "merged" refers to.** In this clone, `origin` is a stale personal fork (`NickBurkhartBB/flagship`) and `upstream` is `brandingbrand/flagship`. An agent checking `origin/develop` sees months-old state; checking `upstream/develop` gives the real state. The agent has to guess which one counts.
- **The target depends on which tree you look at.** The skill derives pending minors from the `packages/templates/react-native/` listing, but doesn't say on which branch.
  - The branch-local listing (which already contains 0.87) gives 0.88 as the lowest pending minor.
  - The `upstream/develop` listing (top is 0.86) gives 0.87.
  - The agent mixed the two up and reported the wrong blocker.
- **The no-stacking rule blocks local work.** "Never start the next version until the current one has merged" stops 0.88 while #2908 (0.87) is open with every check green. Merging is a human or GitHub action. The agent can't satisfy the rule itself (`gh pr merge` is denied).
- **Fixing a stacked branch needs history-rewriting git.** Re-cutting `feat/rn-0.88` from `upstream/develop` normally takes `git reset --hard` or `git rebase`. Both are denied in auto mode, so the agent can only report the problem, not fix it.

**Suggestion:** name the remote and branch explicitly (for example `upstream/develop`), state whether derivation uses the local branch or the base branch, and allow an explicit "stack on PR #N" override.

## 2. npm registry

- **Dist-tags can't be trusted.** `0.XX-stable` is no longer published reliably, so the harvest script resolves the exact patch itself (`npm view react-native@0.XX.x`).
- **Deprecated publishes look like real versions.** `react-native@1000.0.0` was published by accident. Filtering to `X.Y.0` doesn't drop it, only the `deprecated` flag does.
- **Range queries for `deprecated` give unlabelled output.** `npm view react-native@'>=0.87.0' deprecated` prints the message without saying which version it belongs to. Querying each version one by one is unambiguous.
- **The patch can drift during a run.** The harvest resolves the latest patch at that moment. If a new patch is published before the profile is filled or CI runs, the harvested template and the "latest patch" no longer match.
- **The harvest isn't reproducible.** The script runs `npx @react-native-community/cli@latest init`. The CLI version isn't pinned, so the same command can produce different output over time.

## 3. Where profile pins come from

- **Inheriting pins is unsafe.** Spreading the previous profile silently carries old pins forward. For 0.87.1 → 0.88.2 the template moves `react` from `19.2.3` to `19.3.0`. Inheriting would keep 0.88 on the wrong React, and nothing would catch it until runtime (two copies of React) or the native build.
- **There are two equivalent sources:**
  - `npm pack @react-native-community/template@<patch>`: the official package, but it needs a download and an extract.
  - `rn-diff-purge` (the data behind the upgrade helper):
    - full file: `https://raw.githubusercontent.com/react-native-community/rn-diff-purge/release/<patch>/RnDiffApp/package.json`
    - diff: `https://raw.githubusercontent.com/react-native-community/rn-diff-purge/diffs/diffs/<from>..<to>.diff`
- **The upgrade helper page is a JavaScript app.** Fetching its URL gives no data; use the raw URLs above.
- **A diff isn't enough on its own.** It shows only lines that changed, so a pin that was already wrong in an earlier profile stays invisible. Compare against the complete `package.json`.
- **`rn-diff-purge` is a community repo and can lag behind.** A brand-new patch may 404 for a while. When that happens, stop rather than fall back to inheriting.
- **The template adds packages between minors.** Example: `@react-native/jest-preset` appeared in 0.85. Whether to track a new package is a policy decision; the skill says not to add one during an adoption.

## 4. Native toolchain

- **The required versions live in CI config.** Local Node, Ruby and Java must match the `setup-*` steps in `.github/workflows/pr-compile.yml`. This is a local file, but the requirement is set by CI, not by the repo's runtime needs.
- **The builds need the network.** `pod install` (CocoaPods CDN) and Gradle (Maven) download during prebuild and build, so a flaky network looks like an adoption failure.
- **Xcode, the Android SDK and the JDK** are machine state the agent can't, and shouldn't, install.

## 5. Ecosystem library compatibility

- **Nothing in the repo records which versions work together.** Profiles don't track screens, gesture-handler, reanimated, safe-area-context, async-storage, webview or the community CLI. Picking a working version means reading npm and GitHub release notes, which takes judgement.
- **Only the native compile reveals a break.** The tests don't.

## 6. GitHub CI as the gate

- **The definition of done requires CI.** It needs the `test-templates (0.XX)` job and green `PR Compile` `android`/`ios` jobs. Both need a push and a PR, and `git push` is denied in this environment, so an agent can't complete the full skill alone.
- **The `test-templates` matrix comes from the directory listing on the PR branch.** The job appears only if the template directory was pushed.
- **Code-owner review and marking a PR ready** are human steps.

## 7. Fallbacks that fail silently inside the repo

- **The test env picks an older template without saying so.** If `packages/templates/react-native/0.XX/` is missing, `FLAGSHIP_CODE_TEST_RN_VERSION` falls back to the nearest lower minor, and tests pass against the wrong version.
- **Cached test results can replay.** `test` is a Turbo-cached task and the env var isn't in the cache key, so `--force` is mandatory.
- **Supporting files fall back the same way.** `packages/templates/supporting-files/` resolves to the nearest lower version, so a missing directory supplies older files without any error.

## 8. Things in the skill that will go out of date

- It hardcodes "default 0.82 template" for plain `yarn test`. That number is a cached value that will rot.
- Its changeset package list can drift from the previous adoption's changeset. The skill tells the agent to prefer the previous changeset, but that is one more thing to cross-check.
