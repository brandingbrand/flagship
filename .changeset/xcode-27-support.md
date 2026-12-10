---
"@brandingbrand/code-cli-kit": minor
"@brandingbrand/code-plugin-transform-template": minor
"@brandingbrand/code-preset-react-native": minor
"@brandingbrand/code-plugin-verify-dependencies": patch
---

add Xcode 27 support for React Native 0.82+ via `ios.xcode27`

- SceneDelegate (UIScene lifecycle) in AppDelegate.swift with warm and cold launch deep links
- `UIApplicationSceneManifest` in Info.plist
- fail prebuild when `react-native-navigation` is installed (no UIScene support yet)
- Podfile `post_install` fixes for pod deployment targets and fmt C++17, opt out with `ios.podfile.podsDeploymentTarget: false` / `ios.podfile.podsCxxLanguageStandard: false`
- require `@react-native-community/cli` 20.2.0 for React Native 0.82+ (Xcode 27 Device Hub)
