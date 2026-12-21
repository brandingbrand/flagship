import {BuildConfig, logger, string} from '@brandingbrand/code-cli-kit';

/**
 * Configuration object for Android Gradle properties
 */
export default {
  /** Regular expression to match gradle.properties files */
  __test: /\bgradle\.properties$/gm,

  /**
   * Updates the android.useAndroidX property in gradle.properties
   * @param content The current content of gradle.properties
   * @param config Build configuration object containing Android settings
   * @returns Updated gradle.properties content
   */
  useAndroidX: (content: string, config: BuildConfig): string => {
    if (config.android.gradle?.properties?.useAndroidX === undefined)
      return content;

    return string.replace(
      content,
      /(android\.useAndroidX=).*/m,
      `$1${config.android.gradle.properties.useAndroidX}`,
    );
  },

  /**
   * Updates the android.enableJetifier property in gradle.properties
   * @param content The current content of gradle.properties
   * @param config Build configuration object containing Android settings
   * @returns Updated gradle.properties content
   */
  enableJetifier: (content: string, config: BuildConfig): string => {
    if (config.android.gradle?.properties?.enableJetifier === undefined)
      return content;

    return string.replace(
      content,
      /(android\.enableJetifier=).*/m,
      `$1${config.android.gradle.properties.enableJetifier}`,
    );
  },

  /**
   * Updates the FLIPPER_VERSION property in gradle.properties
   * @param content The current content of gradle.properties
   * @param config Build configuration object containing Android settings
   * @returns Updated gradle.properties content
   */
  flipperVersion: (content: string, config: BuildConfig): string => {
    if (!config.android.gradle?.properties?.FLIPPER_VERSION) return content;

    return string.replace(
      content,
      /(FLIPPER_VERSION=).*/m,
      `$1${config.android.gradle.properties.FLIPPER_VERSION}`,
    );
  },

  /**
   * Updates the reactNativeArchitectures property in gradle.properties
   * @param content The current content of gradle.properties
   * @param config Build configuration object containing Android settings
   * @returns Updated gradle.properties content
   */
  reactNativeArchitectures: (content: string, config: BuildConfig): string => {
    if (!config.android.gradle?.properties?.reactNativeArchitectures)
      return content;

    return string.replace(
      content,
      /(reactNativeArchitectures=).*/m,
      `$1${config.android.gradle.properties.reactNativeArchitectures}`,
    );
  },

  /**
   * Warns that newArchEnabled is ignored in RN82+ and returns content unchanged
   * @param content - The current content of gradle.properties
   * @param config - Build configuration object containing Android settings
   * @returns The unmodified gradle.properties content
   */
  newArchEnabled: (content: string, config: BuildConfig): string => {
    if (config.android.gradle?.properties?.newArchEnabled !== undefined) {
      logger.warn(
        'newArchEnabled is ignored for gradle properties in React Native 0.82+, you can safely remove from configuration',
      );
    }

    return content;
  },

  /**
   * Updates the hermesEnabled property in gradle.properties
   * @param content The current content of gradle.properties
   * @param config Build configuration object containing Android settings
   * @returns Updated gradle.properties content
   */
  hermesEnabled: (content: string, config: BuildConfig): string => {
    if (config.android.gradle?.properties?.hermesEnabled === undefined)
      return content;

    return string.replace(
      content,
      /(hermesEnabled=).*/m,
      `$1${config.android.gradle.properties.hermesEnabled}`,
    );
  },

  /**
   * Updates the edgeToEdgeEnabled property in gradle.properties to enable/disable the new edge-to-edge display mode.
   *
   * @param content - The current content of gradle.properties file as a string
   * @param config - Build configuration object containing Android settings
   * @param config.android.gradle.properties.edgeToEdgeEnabled - Boolean flag indicating whether edge-to-edge mode should be enabled.
   *                                                             If unset, the template's value is left as-is (`true` for RN 0.87+).
   * @returns Updated gradle.properties content with modified edgeToEdgeEnabled setting
   *
   * @example
   * ```ts
   * // Example config object
   * const config = {
   *   android: {
   *     gradle: {
   *       properties: {
   *         edgeToEdgeEnabled: true
   *       }
   *     }
   *   }
   * };
   * ```
   */
  edgeToEdgeEnabled: (content: string, config: BuildConfig): string => {
    if (config.android.gradle?.properties?.edgeToEdgeEnabled === undefined)
      return content;
    return string.replace(
      content,
      /(edgeToEdgeEnabled=).*/m,
      `$1${!!config.android.gradle?.properties?.edgeToEdgeEnabled}`,
    );
  },
};
