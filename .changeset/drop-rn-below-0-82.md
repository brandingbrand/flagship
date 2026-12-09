---
"@brandingbrand/code-templates": major
"@brandingbrand/code-plugin-verify-dependencies": major
"@brandingbrand/code-cli": major
"@brandingbrand/code-cli-kit": major
"@brandingbrand/code-jest-config": major
"@brandingbrand/code-plugin-transform-template": major
"@brandingbrand/code-plugin-native-navigation": major
"@brandingbrand/code-plugin-react-navigation": major
---

drop support for react-native below 0.82. Removes 0.72-0.81 templates, supporting files, dependency profiles, and transforms; 0.82 is now the self-contained base. Jest template default moves to 0.82. code-plugin-native-navigation: requires react-native-navigation >=8.6.3, rewrites MainApplication.kt for the 0.82+ ReactHost template, deprecated (removed in v16). Profiles pin react-native-navigation per version (0.82 ^8.6.3, 0.83 ^8.7.0, 0.84 ^8.7.6). See the v15 migration guide.
