---
name: add-rn-version
description: Add a React Native minor (e.g. 0.88) to Flagship Code locally. Harvest template, fill profile, align pins, build example on both platforms, run gate, write changeset, commit. No GitHub, no PR. Use when asked to add/adopt an RN version locally.
argument-hint: <0.XX>
---

# Add RN Version (local)

Target: `$ARGUMENTS` (format `0.XX`). Called `0.XX` below; previous minor = highest dir in `packages/templates/react-native/` below it, called `0.PP`.

Local only. Never push, never open PRs, never check branch/PR/merge state. Only network use: what `scripts/add-rn-version`, `yarn install`, `pod install` (via prebuild) do themselves, plus the read-only template fetch in step 3.

Run commands verbatim from repo root. Run each step and read output; never assume pass.

## Steps

### 0. Validate arg

- Must match `^0\.[0-9]{2}$`. Else stop.
- `packages/templates/react-native/0.XX/` must not exist. Else stop and report.

### 1. Install

```sh
yarn install
```

### 2. Harvest

```sh
./scripts/add-rn-version 0.XX
```

Creates `packages/templates/react-native/0.XX/` (android + ios), registers version in `packages/cli-kit/src/@types/config.ts` and `packages/cli/src/ui/constants/messaging.ts`, creates shell profile `packages/plugin-verify-dependencies/src/profile/0.XX.ts` + registers in `index.ts`, bumps root `package.json` `react-native` pin. Note resolved exact patch it prints.

Script fails → stop, report output.

### 3. Fill profile

Edit `packages/plugin-verify-dependencies/src/profile/0.XX.ts` only.

Source of truth = upstream template `package.json` for the patch harvested in step 2 (`<patch>`, e.g. `0.88.2`), the same data the upgrade helper renders:

```sh
curl -fsSL https://raw.githubusercontent.com/react-native-community/rn-diff-purge/release/<patch>/RnDiffApp/package.json
```

Optional, to see what moved (`<prev-patch>` = latest `0.PP.x`, e.g. from `npm view react-native@0.PP.x version`):
`https://raw.githubusercontent.com/react-native-community/rn-diff-purge/diffs/diffs/<prev-patch>..<patch>.diff`
(human view: `https://react-native-community.github.io/upgrade-helper/?from=<prev-patch>&to=<patch>`).

Fetch fails (404 = release not yet published by rn-diff-purge) → stop, report. Don't fall back to inheriting.

Rules:
- Import + spread `0.PP` profile (same shape as `0.PP.ts`, which spreads its predecessor).
- `react-native` + every `@react-native/*` entry the merged profile tracks: re-declare with `version: '^0.XX.0'` (minor floor, not patch; profile-version test requires it). Keep `capabilities`/`devOnly`/`required`/JSDoc.
- Every other tracked key also in template `package.json` (e.g. `react`, `@types/react`, cli pkgs, `@babel/*`): copy template string verbatim, range operator included (`"19.3.0"` → `'19.3.0'`, `"^7.25.2"` → `'^7.25.2'`). Differs from inherited → re-declare in `0.XX.ts` with new version; list each change in report.
- Tracked key not in template: inherit unchanged.
- Template key not tracked by profile (incl. new `@react-native/*`): don't add.
- Result must end `} satisfies DependencyProfile;`. No TODOs, no placeholders.

### 4. Align workspace

```sh
yarn workspace @brandingbrand/code-example flagship-code align-deps --profile 0.XX --fix
yarn install
```

Then set existing `react` and `react-native` entries in root `package.json` to the exact strings the `0.XX` profile resolves to (`react-native` from step 3; `react` inherited). Edit existing entries only. Never hand-edit `apps/example/package.json` pins (align-deps owns them).

```sh
yarn install
yarn why react
```

More than one resolved `react` version → fix the disagreeing pin, rerun. Don't continue with two.

### 5. Native builds (both platforms)

Toolchain must match `.github/workflows/pr-compile.yml` (`setup-node`, `setup-ruby`, `setup-java` versions). Read file, compare with `node -v`, `ruby -v`, `java -version`. Mismatch/missing → stop, report as env blocker. Don't install anything.

Run all four:

```sh
yarn workspace @brandingbrand/code-example prebuild --build internal --env prod --platform android --verbose
cd apps/example/android && ./gradlew assembleDebug && cd ../../..
yarn workspace @brandingbrand/code-example prebuild --build internal --env prod --platform ios --verbose
cd apps/example/ios && xcodebuild -workspace app.xcworkspace -scheme app -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build && cd ../../..
```

Failure caused by a non-profile ecosystem lib (screens, gesture-handler, reanimated, safe-area-context, async-storage, webview, etc.) → stop, report lib + error excerpt. Don't bump it; user decides pin.

### 6. Local gate

All green, this order:

```sh
yarn install
yarn build
yarn lint
FLAGSHIP_CODE_TEST_RN_VERSION=0.XX yarn test --force
```

`--force` required (env var not in turbo cache key).

### 7. Changeset

Copy shape of `.changeset/rn-0-PP.md` if present. Else write `.changeset/rn-0-XX.md`:

```md
---
"@brandingbrand/code-plugin-verify-dependencies": minor
"@brandingbrand/code-templates": minor
"@brandingbrand/code-cli-kit": minor
"@brandingbrand/code-cli": minor
---

add support for react-native 0.XX
```

Add another package only if this run modified it (e.g. `apps/example` is private, not listed).

### 8. Commit

```sh
git add -A
git status
```

Check staged set only has expected files (template dir, profile + index, cli-kit config, cli messaging, root + example `package.json`, `yarn.lock`, changeset; plus regenerated example native dirs only if already tracked). Unexpected file → unstage, mention in report.

```sh
git commit -m "feat: add support for react-native 0.XX"
```

No AI attribution. No push.

### 9. Report

Print:
- resolved exact RN patch
- profile pins changed vs `0.PP` (key: old → new)
- each command run + pass/fail
- `yarn why react` result
- files changed (`git show --stat HEAD`)
- anything skipped/blocked and why

## Stop conditions

Stop, report step + exact output, change nothing further:

- `prebuild` warns `cannot find keyword ... in file path ...` (transforms need tooling work)
- version needs own dir under `packages/templates/supporting-files/` or new transform sets in `plugin-transform-template`
- a gate fails after two focused fix attempts

## Never edit

- harvested content in `packages/templates/react-native/0.XX/`
- `scripts/`, `packages/jest-config/`, `.github/workflows/`
- plugin source/tests (profiles are data, in scope)
- changesets config / release tooling

Never weaken/delete assertions to go green.
