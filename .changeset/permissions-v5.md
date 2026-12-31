---
"@brandingbrand/code-plugin-permissions": major
---

support react-native-permissions 5.x, reconcile permission map

Peer range widened to 4.x and 5.x. Use 5.6.2+ for React Native 0.85+.

Breaking:

- iOS `BluetoothPeripheral` removed. Use `Bluetooth`; it now writes both `NSBluetoothAlwaysUsageDescription` and `NSBluetoothPeripheralUsageDescription`.
- iOS `PhotoLibraryAdd` renamed `PhotoLibraryAddOnly`.
- iOS `Calendars` writes `NSCalendarsFullAccessUsageDescription` (was `NSCalendarsUsageDescription`).
- iOS `MediaLibrary` now requires `text` (`NSAppleMusicUsageDescription`).
- iOS `LocationAccuracy` now requires `purposeKey`; duplicate entries with differing purpose keys or text now throw.
- Prebuild throws on an iOS permission unknown to the installed react-native-permissions (setup.rb only warned and skipped).
- Prebuild throws on missing, empty or whitespace-only `text`, and on differing `text` for a shared key (`MediaLibrary` and `StoreKit`).

Added: iOS `CalendarsWriteOnly`, `PhotoLibraryAddOnly`, `StoreKit`; Android `READ_MEDIA_VISUAL_USER_SELECTED`.

Fixed: Android `ADD_VOICEMAIL` written as `com.android.voicemail.permission.ADD_VOICEMAIL`.
