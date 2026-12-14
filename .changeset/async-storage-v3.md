---
"@brandingbrand/code-app-env": minor
---

support @react-native-async-storage/async-storage 3.x

Peer range widened to 3.x. AsyncStorage dev menu screen uses `getMany`/`removeMany` on 3.x, falls back to `multiGet`/`multiRemove` on 1.x/2.x. 3.x needed for Xcode 27.
