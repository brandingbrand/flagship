/**
 * iOS permissions, keyed by react-native-permissions `ios/` handler name
 * (the names `setup_permissions` accepts).
 */
export const ios = {
  /**
   * App Tracking Transparency.
   */
  AppTrackingTransparency: {
    usageKey: 'NSUserTrackingUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Bluetooth. Also writes `NSBluetoothPeripheralUsageDescription` with the same text.
   */
  Bluetooth: {
    usageKey: 'NSBluetoothAlwaysUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Full calendar access.
   */
  Calendars: {
    usageKey: 'NSCalendarsFullAccessUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Write-only calendar access.
   */
  CalendarsWriteOnly: {
    usageKey: 'NSCalendarsWriteOnlyAccessUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to the camera.
   */
  Camera: {
    usageKey: 'NSCameraUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to contacts.
   */
  Contacts: {
    usageKey: 'NSContactsUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Face ID.
   */
  FaceID: {
    usageKey: 'NSFaceIDUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to temporary precise location.
   */
  LocationAccuracy: {
    usageKey: 'NSLocationTemporaryUsageDescriptionDictionary',
    purposeKey: 'REQUIRED',
  },
  /**
   * Access to location always.
   */
  LocationAlways: {
    usageKey: 'NSLocationAlwaysAndWhenInUseUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to location when in use.
   */
  LocationWhenInUse: {
    usageKey: 'NSLocationWhenInUseUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to the media library.
   */
  MediaLibrary: {
    usageKey: 'NSAppleMusicUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to the microphone.
   */
  Microphone: {
    usageKey: 'NSMicrophoneUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to motion activity.
   */
  Motion: {
    usageKey: 'NSMotionUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to notifications.
   */
  Notifications: {
    usageKey: undefined,
    purposeKey: undefined,
  },
  /**
   * Access to the photo library.
   */
  PhotoLibrary: {
    usageKey: 'NSPhotoLibraryUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Add-only photo library access.
   */
  PhotoLibraryAddOnly: {
    usageKey: 'NSPhotoLibraryAddUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to reminders.
   */
  Reminders: {
    usageKey: 'NSRemindersFullAccessUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Siri.
   */
  Siri: {
    usageKey: 'NSSiriUsageDescription',
    purposeKey: undefined,
  },
  /**
   * Access to speech recognition.
   */
  SpeechRecognition: {
    usageKey: 'NSSpeechRecognitionUsageDescription',
    purposeKey: undefined,
  },
  /**
   * StoreKit. Shares its usage key with MediaLibrary.
   */
  StoreKit: {
    usageKey: 'NSAppleMusicUsageDescription',
    purposeKey: undefined,
  },
} as const;

/**
 * Represents a set of Android permissions.
 */
export const android = [
  'ACCEPT_HANDOVER',
  'ACCESS_BACKGROUND_LOCATION',
  'ACCESS_COARSE_LOCATION',
  'ACCESS_FINE_LOCATION',
  'ACCESS_MEDIA_LOCATION',
  'ACTIVITY_RECOGNITION',
  'ADD_VOICEMAIL',
  'ANSWER_PHONE_CALLS',
  'BLUETOOTH_ADVERTISE',
  'BLUETOOTH_CONNECT',
  'BLUETOOTH_SCAN',
  'BODY_SENSORS',
  'BODY_SENSORS_BACKGROUND',
  'CALL_PHONE',
  'CAMERA',
  'GET_ACCOUNTS',
  'NEARBY_WIFI_DEVICES',
  'POST_NOTIFICATIONS',
  'PROCESS_OUTGOING_CALLS',
  'READ_CALENDAR',
  'READ_CALL_LOG',
  'READ_CONTACTS',
  'READ_EXTERNAL_STORAGE',
  'READ_MEDIA_AUDIO',
  'READ_MEDIA_IMAGES',
  'READ_MEDIA_VIDEO',
  'READ_MEDIA_VISUAL_USER_SELECTED',
  'READ_PHONE_NUMBERS',
  'READ_PHONE_STATE',
  'READ_SMS',
  'RECEIVE_MMS',
  'RECEIVE_SMS',
  'RECEIVE_WAP_PUSH',
  'RECORD_AUDIO',
  'SEND_SMS',
  'USE_SIP',
  'UWB_RANGING',
  'WRITE_CALENDAR',
  'WRITE_CALL_LOG',
  'WRITE_CONTACTS',
  'WRITE_EXTERNAL_STORAGE',
] as const;

/**
 * Android permissions outside the `android.permission` namespace.
 */
export const androidNamespace: Partial<
  Record<(typeof android)[number], string>
> = {
  ADD_VOICEMAIL: 'com.android.voicemail.permission',
};
