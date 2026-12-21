import * as t from 'io-ts';

/**
 * Represents the schema for versioning information.
 *
 * @example
 * ```
 * versioning: {
 *   version: "1.5",
 *   build: 3
 * }
 * ```
 */
const VersioningSchema = t.intersection([
  /**
   * The version string.
   * @default "1.0"
   */
  t.type({
    version: t.string,
  }),

  /**
   * Optional build number.
   * @default 1
   */
  t.partial({
    build: t.number,
  }),
]);

/**
 * Represents the schema for framework information.
 *
 * @example
 * ```
 * frameworks: {
 *   framework: "MyFramework.framework",
 *   path: "./path/to/framework/directory"
 * }
 * ```
 *
 * @example
 * ```
 * frameworks: {
 *   framework: "Sprite.framework"
 * }
 * ```
 */
const FrameworksSchema = t.array(
  t.intersection([
    /**
     * The name of the framework, this can be a system framework
     * or custom framework
     */
    t.type({
      framework: t.string,
    }),

    /**
     * Path to the framework if it's a custom framework i.e. not
     * a system framework Sprite.framework
     */
    t.partial({
      path: t.string,
    }),
  ]),
);

/**
 * Represents the schema for a Podfile.
 *
 * @example
 * ```
 * podfile: {
 *   config: ["inhibit_all_warnings!"],
 *   pods: ["pod 'PubNub', '~> 4.0'", "pod 'FlagshipCode', '~> 13.0'"]
 * }
 * ```
 */
const PodfileSchema = t.partial({
  /**
   * Optional flag to enable new React Native architecture.
   *
   * @default false
   */
  newArchEnabled: t.boolean,

  /**
   * Optional array of top-level configurations
   */
  config: t.array(t.string),

  /**
   * Optional array of pods
   */
  pods: t.array(t.string),
});

/**
 * Represents the schema for URL scheme information.
 *
 * @example
 * ```
 * urlScheme: {
 *   scheme: "myapp",
 *   host: "app"
 * }
 * ```
 *
 * @example
 * ```
 * urlScheme: {
 *   scheme: "myapp",
 * }
 * ```
 */
const UrlSchemeSchema = t.intersection([
  /**
   * URL scheme
   */
  t.type({
    scheme: t.string,
  }),

  /**
   * Optional URL host. Most times with apps there is no
   * need for a host.
   */
  t.partial({
    host: t.string,
  }),
]);

/**
 * Represents the schema for style information.
 *
 * @example
 * style: "light"
 *
 * @example
 * style: "dark"
 *
 * @example
 * style: "system"
 */
const StyleSchema = t.union([
  t.literal('light'),
  t.literal('dark'),
  t.literal('system'),
]);

/**
 * Represents the schema for the orientation information.
 *
 * @example
 * orientation: ["portrait"]
 */
const IOSOrientationSchema = t.array(
  t.union([
    t.literal('portrait'),
    t.literal('portraitUpsideDown'),
    t.literal('landscapeLeft'),
    t.literal('landscapeRight'),
  ]),
);

/**
 * Represents the schema for a property list (plist).
 *
 * @example
 * plist: {
 *   urlScheme: {
 *     scheme: "myapp",
 *   },
 *   style: "light",
 *   orientation: ["portrait"]
 * },
 */
const PlistSchema = t.partial({
  /**
   * Optional URL Scheme information
   *
   * @link UrlSchemeSchema
   */
  urlScheme: UrlSchemeSchema,

  /**
   * Optional style configuration
   *
   * @link StyleSchema
   */
  style: StyleSchema,

  /**
   * Optional orientation configuration
   *
   * @link IOSOrientationSchema
   */
  orientation: IOSOrientationSchema,
});

/**
 * Represents the schema for iOS signing information.
 * This configuration is more important for continuous integration.
 *
 * @example
 * ```
 * signing: {
 *   appleCert: "signing/AppleWWDRCA.cer",
 *   distCert: "signing/enterprise/enterprise.cer",
 *   distP12: "signing/enterprise/enterprise.p12",
 *   distCertType: "iPhone Distribution",
 *   exportTeamId: "ABC12345",
 *   profilesDir: "signing/enterprise",
 *   provisioningProfileName: "In House Provisioning Profile",
 *   exportMethod: "enterprise",
 * }
 * ```
 */
const IOSSigningSchema = t.type({
  /**
   * Path to Apple certificate - this can be retrieved at https://www.apple.com/certificateauthority/
   * relative to the root of the project.
   */
  appleCert: t.string,

  /**
   * Path to the distribution certificate relative to the root of the project.
   */
  distCert: t.string,

  /**
   * Path to the distribution p12 relative to the root of the project.
   */
  distP12: t.string,

  /**
   * Type of distrution certificate.
   */
  distCertType: t.union([
    t.literal('iPhone Development'),
    t.literal('iPhone Distribution'),
    t.literal('Apple Development'),
    t.literal('Apple Distribution'),
  ]),

  /**
   * Type of export method i.e. distribution location
   */
  exportMethod: t.union([
    t.literal('app-store'),
    t.literal('validation'),
    t.literal('ad-hoc'),
    t.literal('package'),
    t.literal('enterprise'),
    t.literal('development'),
    t.literal('developer-id'),
    t.literal('mac-application'),
  ]),

  /**
   * Export team identifier.
   */
  exportTeamId: t.string,

  /**
   * Directory of your provisioning profile(s) relative to the root of the project
   */
  profilesDir: t.string,

  /**
   * Provisioning profile name, not to be confused with the filename.
   */
  provisioningProfileName: t.string,
});

/**
 * Represents the schema for iOS configuration.
 *
 * @example
 * ```
 * ios: {
 *   bundleId: "com.app",
 *   displayName: "App",
 * }
 * ```
 */
const IOSSchema = t.exact(
  t.intersection([
    /**
     * Required attributes for the iOS configuration.
     *
     * @example
     * ios: {
     *   bundleId: "com.app",
     *   displayName: "App",
     * }
     * ```
     */
    t.type({
      /**
       * Bundle identifier of your application.
       */
      bundleId: t.string,

      /**
       * Display name of your application.
       */
      displayName: t.string,
    }),

    /**
     * Optional attributes for the iOS configuration
     *
     * @example
     * ```
     * ios: {
     *   bundleId: "com.app",
     *   displayName: "App",
     *   entitlementsFilePath: "./path/to/app.entitlements",
     *   privacyManifestPath: "./path/to/PrivacyInfo.xcprivacy"
     *   frameworks: {
     *     framework: "Sprite.framework",
     *   },
     *   deploymentTarget: "15.0",
     *   podfile: {
     *     config: ["inhibit_all_warnings!"],
     *     pods: ["pod 'PubNub', '~> 4.0'", "pod 'FlagshipCode', '~> 13.0'"],
     *   },
     *   plist: {
     *     urlScheme: {
     *       scheme: "myapp"
     *     },
     *     style: "light",
     *     orientation: ["portrait"],
     *   },
     *   signing: {
     *     appleCert: "signing/AppleWWDRCA.cer",
     *     distCert: "signing/enterprise/enterprise.cer",
     *     distP12: "signing/enterprise/enterprise.p12",
     *     distCertType: "iPhone Distribution",
     *     exportTeamId: "ABC12345",
     *     profilesDir: "signing/enterprise",
     *     provisioningProfileName: "In House Provisioning Profile",
     *     exportMethod: "enterprise",
     *   },
     *   targetedDevices: "1",
     *   versioning: {
     *     version: "1.5",
     *     build: 3,
     *   },
     *   gemfile: ["gem 'sqlite3'"]
     * }
     * ```
     */
    t.partial({
      /**
       * Optional entitlements path relative to the root of the project.
       */
      entitlementsFilePath: t.string,

      /**
       * Optional PrivacyInfo.xcprivacy path relative to the root of the project.
       *
       * https://developer.apple.com/documentation/bundleresources/privacy_manifest_files
       */
      privacyManifestPath: t.string,

      /**
       * Optional frameworks.
       *
       * @link FrameworksSchema
       */
      frameworks: FrameworksSchema,

      /**
       * Optional minimum version of the iOS operating system that an app is designed to support.
       *
       * @default "13.4"
       */
      deploymentTarget: t.string,

      /**
       * Optional podfile configuration.
       *
       * @link PodfileSchema
       */
      podfile: PodfileSchema,

      /**
       * Optional Property list (plist) configuration.
       *
       * @link PlistSchema
       */
      plist: PlistSchema,

      /**
       * Optional signing configuration.
       *
       * @link IOSSigningSchema
       */
      signing: IOSSigningSchema,

      /**
       * Optional targeted devices.
       *
       * - iPhone: "1"
       * - iPad: "2"
       * - Universal: "1,2"
       *
       * @default "1"
       */
      targetedDevices: t.union([
        t.literal('1'),
        t.literal('2'),
        t.literal('1,2'),
      ]),

      /**
       * Optional versioning configuration.
       *
       * @link VersioningSchema
       */
      versioning: VersioningSchema,

      /**
       * Optional array of gems to add to to Gemfile.
       */
      gemfile: t.array(t.string),
    }),
  ]),
);

/**
 * Represents the optional schema for App Gradle configuration.
 *
 * @example
 * ```
 * appGradle: {
 *   dependencies: ["com.example.android:app-magic:12.3"],
 *   release: {
 *     minifyEnabled: true,
 *     shrinkResources: true,
 *     proguardRules: ["-keep class com.example.** { *; }"],
 *   },
 * }
 * ```
 */
const AppGradleSchema = t.partial({
  /**
   * Optional array configuration to include external binaries or other library modules to your
   * build as dependencies.
   */
  dependencies: t.array(t.string),

  /**
   * Optional release build type configuration for R8/ProGuard minification.
   */
  release: t.partial({
    /**
     * Enables R8 code minification for release builds (sets `enableProguardInReleaseBuilds`).
     */
    minifyEnabled: t.boolean,

    /**
     * Removes unused resources from release builds. Requires `minifyEnabled: true`.
     */
    shrinkResources: t.boolean,

    /**
     * Default Android ProGuard file passed to `getDefaultProguardFile`.
     *
     * @default 'proguard-android.txt' (template value, left unchanged when unset)
     */
    defaultProguardFile: t.union([
      t.literal('proguard-android.txt'),
      t.literal('proguard-android-optimize.txt'),
    ]),

    /**
     * Additional ProGuard rule files, relative to the project root.
     */
    proguardFiles: t.array(t.string),

    /**
     * Lines appended to `android/app/proguard-rules.pro`.
     */
    proguardRules: t.array(t.string),
  }),
});

/**
 * Represents the optional schema for Project Gradle configuration.
 *
 * @example
 * ```
 * projectGradle: {
 *   buildToolsVersion: "33.0.0",
 *   compileSdkVersion: 33,
 *   minSdkVersion: 21,
 *   ndkVersion: "23.1.7779620",
 *   repositories: ["brandingbrand()"],
 *   targetSdkVersion: 33,
 *   ext: ['kotlinVersion: "1.6.0"'],
 *   dependencies: ["com.example.android:app-magic:12.3"],
 * }
 * ```
 */
const ProjectGradleSchema = t.partial({
  /**
   * Optional Android Build Tools used by the project.
   *
   * @default "33.0.0"
   */
  buildToolsVersion: t.string,

  /**
   * Optional version of the Android SDK that the app is compiled against.
   *
   * @default 33
   */
  compileSdkVersion: t.number,

  /**
   * Optional minimum version of the Android SDK that the app supports.
   *
   * @default 21
   */
  minSdkVersion: t.number,

  /**
   * Optional version of the Android NDK (Native Development Kit) used by the project.
   *
   * @default "23.1.7779620"
   */
  ndkVersion: t.string,

  /**
   * Optional repositories from which the build system should fetch dependencies, such as libraries and plugins, during the build process.
   */
  repositories: t.array(t.string),

  /**
   * Optional version of the Android SDK that the app is targeting.
   *
   * @default 33
   */
  targetSdkVersion: t.number,

  /**
   * Optional version of Kotlin to use for project and potential downstream dependencies.
   *
   * @default "1.7.10"
   */
  kotlinVersion: t.string,

  /**
   * Optional configuration to define the "ext" block (short for "extra properties") is often used
   * in the build.gradle file to define custom variables or properties that can be reused
   * across different parts of the build configuration.
   */
  ext: t.array(t.string),

  /**
   * Optional array configuration to include external binaries or other library modules to your
   * build as dependencies.
   */
  dependencies: t.array(t.string),
});

/**
 * Represents the optional schema for properties configuration.
 *
 * @example
 * ```
 * properties: {
 *   useAndroidX: true,
 *   enableJetifier: true,
 *   FLIPPER_VERSION: "33",
 *   reactNativeArchitectures: "arm64-v8a",
 *   newArchEnabled: false,
 *   hermesEnabled: true
 * }
 * ```
 */
const PropertiesSchema = t.partial({
  /**
   * Optional flag to enable AndroidX package structure.
   *
   * @default true
   */
  useAndroidX: t.boolean,

  /**
   * Optional flag to enable Jetifier for third-party libraries.
   *
   * @default true
   */
  enableJetifier: t.boolean,

  /**
   * Optional version of Flipper SDK to use with React Native.
   *
   * @default "0.182.0"
   */
  FLIPPER_VERSION: t.string,

  /**
   * Optional architectures to build for React Native.
   *
   * @default "armeabi-v7a,arm64-v8a,x86,x86_64"
   */
  reactNativeArchitectures: t.string,

  /**
   * Optional flag to enable new architecture support.
   *
   * @default false
   */
  newArchEnabled: t.boolean,

  /**
   * Optional flag to enable edge-to-edge display mode.
   *
   * Supported in React Native 0.81 and higher. When unset, the RN template's
   * value is kept: `false` for 0.81–0.86, `true` for 0.87+.
   *
   * @default template-dependent (`true` for 0.87+)
   */
  edgeToEdgeEnabled: t.boolean,

  /**
   * Optional flag to enable Hermes JS engine.
   *
   * @default true
   */
  hermesEnabled: t.boolean,
});

/**
 * Represents the schema for Gradle configuration.
 *
 * @example
 * ```
 * gradle: {
 *   appGradle: {
 *     dependencies: ["com.example.android:app-magic:12.3"],
 *     release: {minifyEnabled: true, shrinkResources: true},
 *   },
 *   projectGradle: {
 *     buildToolsVersion: "33.0.0",
 *     compileSdkVersion: 33,
 *     minSdkVersion: 21,
 *     ndkVersion: "23.1.7779620",
 *     repositories: ["brandingbrand()"],
 *     targetSdkVersion: 33,
 *     ext: ['kotlinVersion: "1.6.0"'],
 *     dependencies: ["com.example.android:app-magic:12.3"],
 *   },
 *   properties: {
 *     useAndroidX: true,
 *     enableJetifier: true,
 *     FLIPPER_VERSION: "33",
 *     reactNativeArchitectures: "arm64-v8a",
 *     newArchEnabled: false,
 *     hermesEnabled: true,
 *   },
 * }
 * ```
 */
const GradleSchema = t.partial({
  /**
   * Optional app build.gradle configuration.
   *
   * @link AppGradleSchema
   */
  appGradle: AppGradleSchema,

  /**
   * Optional project build.gradle configuration.
   *
   * @link ProjectGradleSchema
   */
  projectGradle: ProjectGradleSchema,

  /**
   * Optional gradle.properties configuration.
   *
   * @link PropertiesSchema
   */
  properties: PropertiesSchema,
});

/**
 * Represents the schema for the orientation information.
 *
 * @example
 * orientation: "unspecified"
 *
 * @example
 * orientation: "behind"
 *
 * @example
 * orientation: "landscape"
 *
 * @example
 * orientation: "portrait"
 *
 * @example
 * orientation: "reverseLandscape"
 *
 * @example
 * orientation: "reversePortrait"
 *
 * @example
 * orientation: "sensorLandscape"
 *
 * @example
 * orientation: "sensorPortrait"
 *
 * @example
 * orientation: "userLandscape"
 *
 * @example
 * orientation: "userPortrait"
 *
 * @example
 * orientation: "sensor"
 *
 * @example
 * orientation: "fullSensor"
 *
 * @example
 * orientation: "nosensor"
 *
 * @example
 * orientation: "user"
 *
 * @example
 * orientation: "fullUser"
 *
 * @example
 * orientation: "locked"
 */
const AndroidOrientationSchema = t.union([
  t.literal('unspecified'),
  t.literal('behind'),
  t.literal('landscape'),
  t.literal('portrait'),
  t.literal('reverseLandscape'),
  t.literal('reversePortrait'),
  t.literal('sensorLandscape'),
  t.literal('sensorPortrait'),
  t.literal('userLandscape'),
  t.literal('userPortrait'),
  t.literal('sensor'),
  t.literal('fullSensor'),
  t.literal('nosensor'),
  t.literal('user'),
  t.literal('fullUser'),
  t.literal('locked'),
]);

/**
 * Represents the optional schema for Android manifest which contains important
 * metadata about the app, including its package name, permissions, activities,
 * services, receivers, and more. Currently only support url scheme configuration.
 *
 * @example
 * ```
 * manifest: {
 *   urlScheme: {
 *     scheme: "myapp",
 *     host: "app",
 *   },
 * }
 * ```
 */
const ManifestSchema = t.partial({
  /**
   * Represents the optional schema for URL scheme information.
   *
   * @link UrlSchemeSchema
   */
  urlScheme: UrlSchemeSchema,

  /**
   * Represents the optional schema for orientation information.
   *
   * @link AndroidOrientationSchema
   */
  orientation: AndroidOrientationSchema,
});

/**
 * Represents the schema for Android signing information.
 *
 * @example
 * ```
 * signing: {
 *   keyAlias: "key0",
 *   storeFile: "./path/to/release.keystore",
 * }
 * ```
 */
const AndroidSigningSchema = t.type({
  /**
   * Alias assigned to a cryptographic key stored in a keystore file.
   */
  keyAlias: t.string,

  /**
   * Path to store file relative to the project root which is used to sign the Android
   * application package (APK) during the app signing process.
   */
  storeFile: t.string,
});

/**
 * Represents the schema for colors to be used throughout the native Android application.
 *
 * @example
 * ```
 * colors: {
 *   opaque_red: "#f00",
 * }
 * ```
 */
const ColorsSchema = t.record(t.string, t.string);

/**
 * Represents the schema for a collection of strings, of which, one string is provided depending on the amount of something.
 *
 * @example
 * ```
 * plurals: {
 *   numberOfSongsAvailable: [
 *     {
 *       quantity: "one",
 *       value: "1 song found.",
 *     },
 *     {
 *       quantity: "other",
 *       value: "2 songs found.",
 *     },
 *   ],
 * }
 * ```
 */
const PluralsSchema = t.record(
  /**
   * Plural name, this name is used as the resource ID.
   */
  t.string,

  /**
   * An array of plural or singular strings. The value can be a reference to another string resource
   */
  t.array(
    t.type({
      /**
       * Plural quantity, for example, the quantity 1 is a special case. We write "1 book",
       * but for any other quantity we'd write "n books". This distinction between singular
       * and plural is very common, but other languages make finer distinctions
       */
      quantity: t.union([
        t.literal('zero'),
        t.literal('one'),
        t.literal('two'),
        t.literal('few'),
        t.literal('many'),
        t.literal('other'),
      ]),
      /**
       * Pluralized value.
       */
      value: t.string,
    }),
  ),
);

/**
 * Represents the schema for an array of strings that can be referenced from the application.
 *
 * @example
 * ```
 * stringArray: {
 *   planets_array: ["Mercury", "Venus", "Earth", "Mars"],
 * }
 * ```
 */
const StringArraySchema = t.record(t.string, t.array(t.string));

/**
 * Represents the schema for a single string that can be referenced from the application orfrom other
 * resource files (such as an XML layout).
 *
 * @example
 * ```
 * strings: {
 *   string: {
 *     appName: "App",
 *   },
 *   stringArray: {
 *     planets_array: ["Mercury", "Venus", "Earth", "Mars"],
 *   },
 *   plurals: {
 *     numberOfSongsAvailable: [
 *       {
 *         quantity: "one",
 *         value: "1 song found.",
 *       },
 *       {
 *         quantity: "other",
 *         value: "2 songs found.",
 *       },
 *     ],
 *   },
 * }
 * ```
 */
const StringsSchema = t.partial({
  string: t.record(t.string, t.string),
  stringArray: StringArraySchema,
  plurals: PluralsSchema,
});

/**
 * Represents the schema for Android configuration.
 *
 * @example
 * ```
 * android: {
 *   packageName: "com.app",
 *   displayName: "App",
 *   gradle: {
 *     appGradle: {
 *       dependencies: ["com.example.android:app-magic:12.3"],
 *     },
 *     projectGradle: {
 *       buildToolsVersion: "33.0.0",
 *       compileSdkVersion: 33,
 *       minSdkVersion: 21,
 *       ndkVersion: "23.1.7779620",
 *       repositories: ["brandingbrand()"],
 *       targetSdkVersion: 33,
 *       ext: ['kotlinVersion: "1.6.0"'],
 *       dependencies: ["com.example.android:app-magic:12.3"],
 *     },
 *     properties: {
 *       useAndroidX: true,
 *       enableJetifier: true,
 *       FLIPPER_VERSION: "33",
 *       reactNativeArchitectures: "arm64-v8a",
 *       newArchEnabled: false,
 *       hermesEnabled: true,
 *     },
 *   },
 *   manifest: {
 *     urlScheme: {
 *       scheme: "myapp",
 *       host: "app",
 *     },
 *     orientation: "portrait",
 *   },
 *   signing: {
 *     keyAlias: "key0",
 *     storeFile: "./path/to/release.keystore",
 *   },
 *   versioning: {
 *     version: "1.5",
 *     build: 3,
 *   },
 *   gemfile: ["gem 'sqlite3'"],
 *   colors: {
 *     opaque_red: "#f00",
 *   },
 *   style: "light",
 *   strings: {
 *     string: {
 *       appName: "App",
 *     },
 *     stringArray: {
 *       planets_array: ["Mercury", "Venus", "Earth", "Mars"],
 *     },
 *     plurals: {
 *       numberOfSongsAvailable: [
 *         {
 *           quantity: "one",
 *           value: "1 song found.",
 *         },
 *         {
 *           quantity: "other",
 *           value: "2 songs found.",
 *         },
 *       ],
 *     },
 *   },
 * }
 * ```
 */
const AndroidSchema = t.exact(
  t.intersection([
    /**
     * Required attributes for Android configuration.
     *
     * @example
     * android: {
     *   packageName: "com.app",
     *   displayName: "App",
     * }
     */
    t.type({
      /**
       * Package name for your application - this serves as package path and namespace.
       */
      packageName: t.string,

      /**
       * Display name of your application.
       */
      displayName: t.string,
    }),
    t.partial({
      /**
       * Optional gradle configuration.
       *
       * @link GradleSchema
       */
      gradle: GradleSchema,

      /**
       * Optional Android manifest configuration.
       *
       * @link ManifestSchema
       */
      manifest: ManifestSchema,

      /**
       * Optional signing configuration, mostly used for continuous integration.
       *
       * @link AndroidSigningSchema
       */
      signing: AndroidSigningSchema,

      /**
       * Optional versioning configuration.
       *
       * @link VersioningSchema
       */
      versioning: VersioningSchema,

      /**
       * Optional array of gems to add to to Gemfile.
       */
      gemfile: t.array(t.string),

      /**
       * Optional colors configuration.
       *
       * @link ColorsSchema
       */
      colors: ColorsSchema,

      /**
       * Optional style configuration.
       *
       * @link StyleSchema
       */
      style: StyleSchema,

      /**
       * Optional strings configuration.
       *
       * @link StringsSchema
       */
      strings: StringsSchema,
    }),
  ]),
);

/**
 * Represents the required schema for the overall build configuration.
 */
export const BuildConfigSchema = t.type({
  /**
   * Required iOS configuration.
   *
   * @link IOSSchema
   */
  ios: IOSSchema,

  /**
   * Required Android Configuration.
   *
   * @link AndroidSchema
   */
  android: AndroidSchema,
});
