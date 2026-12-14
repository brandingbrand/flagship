import {BuildConfig, fs, path, string} from '@brandingbrand/code-cli-kit';

/**
 * Error message for an anchor miss; a silent miss would ship a release without the configured R8 settings.
 */
const anchorMiss = (label: string): string =>
  `[AppBuildGradleTransformerError]: Unable to apply "${label}", app/build.gradle anchor not found`;

/**
 * Groovy single-quoted literal: no `$` interpolation (double quotes are GStrings).
 */
const groovyString = (value: string): string =>
  `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/**
 * Configuration object for Android build.gradle file modifications
 */
export default {
  /**
   * Regular expression to match Android build.gradle files
   */
  // This regex has an escaped forward slash that ESLint flags, but it's needed
  // to properly match android folder paths on both Windows and Unix systems
  // eslint-disable-next-line no-useless-escape
  __test: /\bandroid\/[^\/]+\/build\.gradle$/gm,

  /**
   * Updates the namespace in build.gradle with the configured package name
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content with updated namespace
   */
  namespace: (content: string, config: BuildConfig): string => {
    return string.replace(
      content,
      /(namespace\s*")(\w|\.)+(")/m,
      `$1${config.android.packageName}$3`,
    );
  },

  /**
   * Updates the applicationId in build.gradle with the configured package name
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content with updated applicationId
   */
  applicationId: (content: string, config: BuildConfig): string => {
    return string.replace(
      content,
      /(applicationId\s*")(\w|\.)+(")/m,
      `$1${config.android.packageName}$3`,
    );
  },

  /**
   * Updates the versionCode in build.gradle with the configured build number
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content with updated versionCode
   */
  versionCode: (content: string, config: BuildConfig): string => {
    if (!config.android.versioning?.build) return content;

    return string.replace(
      content,
      /(versionCode\s+)\d+/m,
      `$1${config.android.versioning?.build}`,
    );
  },

  /**
   * Updates the versionName in build.gradle with the configured version
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content with updated versionName
   */
  versionName: (content: string, config: BuildConfig): string => {
    if (!config.android.versioning?.version) return content;

    return string.replace(
      content,
      /(versionName\s*")(\w|\.)+(")/m,
      `$1${config.android.versioning?.version}$3`,
    );
  },

  /**
   * Adds signing configuration to build.gradle for release builds
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content with signing configuration
   */
  signingConfig: (content: string, config: BuildConfig): string => {
    if (!config.android.signing) return content;

    if (!config.android.signing.storeFile) {
      throw new Error(
        '[AppBuildGradleTransformerError]: Required parameter "storeFile" was not found in "android.signing"',
      );
    }
    if (!config.android.signing.keyAlias) {
      throw new Error(
        '[AppBuildGradleTransformerError]: Required parameter "keyAlias" was not found in "android.signing"',
      );
    }

    const storeFilePath = path.project.resolve(
      config.android.signing.storeFile,
    );
    if (!fs.existsSync(storeFilePath)) {
      throw new Error(
        `[AppBuildGradleTransformerError]: Specified android keystore file "${storeFilePath}" does not exist.`,
      );
    }

    const storeFileRelativePath = path.relative(
      path.project.resolve('android', 'app'),
      storeFilePath,
    );

    return string.replace(
      content,
      /(signingConfigs\s*{\s*)/m,
      `$1release {
              storeFile file('${storeFileRelativePath}')
              storePassword System.getenv("STORE_PASSWORD")
              keyAlias '${config.android.signing.keyAlias}'
              keyPassword System.getenv("KEY_PASSWORD")
          }
          `,
    );
  },

  /**
   * Updates the release build type to use the signing configuration
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content with updated build type
   */
  buildType: (content: string, config: BuildConfig): string => {
    if (!config.android.signing) return content;

    return string.replace(
      content,
      /(buildTypes\s*{[\s\S]*release\s*{[\s\S]*signingConfig\s+).*/m,
      '$1signingConfigs.release',
    );
  },

  /**
   * Adds additional dependencies to build.gradle from the configuration
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content with added dependencies
   */
  dependencies: (content: string, config: BuildConfig): string => {
    if (config.android.gradle?.appGradle?.dependencies === undefined)
      return content;

    return string.replace(
      content,
      /(dependencies\s*{\s*?\n(\s+))/m,
      `$1${config.android.gradle.appGradle.dependencies.map(it => it).join('\n$2')}\n$2`,
    );
  },

  /**
   * Sets enableProguardInReleaseBuilds from the configured release minifyEnabled
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content
   */
  minifyEnabled: (content: string, config: BuildConfig): string => {
    const minifyEnabled =
      config.android.gradle?.appGradle?.release?.minifyEnabled;
    if (minifyEnabled === undefined) return content;

    return string.replaceOrThrow(
      content,
      /(def\s+enableProguardInReleaseBuilds\s*=\s*)(true|false)/m,
      `$1${minifyEnabled}`,
      anchorMiss('release.minifyEnabled'),
    );
  },

  /**
   * Adds shrinkResources to the release build type
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content
   */
  shrinkResources: (content: string, config: BuildConfig): string => {
    const release = config.android.gradle?.appGradle?.release;
    if (!release?.shrinkResources) return content;

    // AGP rejects shrinkResources without minify (template default off); fail here, not at gradle build.
    if (!release.minifyEnabled) {
      throw new Error(
        '[AppBuildGradleTransformerError]: "android.gradle.appGradle.release.shrinkResources" requires "minifyEnabled: true"',
      );
    }

    return string.replaceOrThrow(
      content,
      /^(\s*)(minifyEnabled\s+enableProguardInReleaseBuilds)$/m,
      '$1$2\n$1shrinkResources true',
      anchorMiss('release.shrinkResources'),
    );
  },

  /**
   * Updates the release proguardFiles with the configured default file and extra files
   * @param content - The original build.gradle content
   * @param config - The build configuration object
   * @returns The modified build.gradle content
   */
  proguardFiles: (content: string, config: BuildConfig): string => {
    const release = config.android.gradle?.appGradle?.release;
    if (!release?.defaultProguardFile && !release?.proguardFiles)
      return content;

    const appDir = path.project.resolve('android', 'app');
    const extraProguardFileArgs = (release.proguardFiles ?? [])
      .map(file => {
        const filePath = path.project.resolve(file);
        if (!fs.existsSync(filePath)) {
          throw new Error(
            `[AppBuildGradleTransformerError]: Specified proguard file "${filePath}" does not exist.`,
          );
        }

        // Posix separators: Groovy reads `\` in strings as escapes.
        const relative = path.relative(appDir, filePath).split(path.sep);
        return `, ${groovyString(relative.join('/'))}`;
      })
      .join('');

    return string.replaceOrThrow(
      content,
      /(proguardFiles\s+getDefaultProguardFile\(")([^"]+)("\),\s*"proguard-rules\.pro")/m,
      // Replacer fn: config values must not expand `$` patterns.
      (_, head: string, file: string, tail: string) =>
        `${head}${release.defaultProguardFile ?? file}${tail}${extraProguardFileArgs}`,
      anchorMiss('release.proguardFiles'),
    );
  },
};
