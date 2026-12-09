import {
  type BuildConfig,
  type PrebuildOptions,
  definePlugin,
  logger,
} from '@brandingbrand/code-cli-kit';

import {ios} from './ios';
import {android} from './android';

const DEPRECATION_MESSAGE =
  '@brandingbrand/code-plugin-native-navigation is deprecated and will be removed in Flagship Code v16; migrate to @brandingbrand/code-plugin-react-navigation';

/**
 * Defines a plugin with functions for both iOS and Android platforms.
 * @deprecated Removed in Flagship Code v16; use @brandingbrand/code-plugin-react-navigation.
 * @alias module:Plugin
 * @param {BuildConfig} build - The build configuration object.
 * @param {PrebuildOptions} options - The options object.
 */
export default definePlugin({
  /**
   * Function to be executed for iOS platform.
   * @param {BuildConfig} build - The build configuration object for iOS.
   * @param {PrebuildOptions} options - The options object for iOS.
   * @returns {Promise<void>} A promise that resolves when the process completes.
   */
  ios: async function (
    build: BuildConfig,
    options: PrebuildOptions,
  ): Promise<void> {
    logger.warn(DEPRECATION_MESSAGE);

    return ios(build, options);
  },

  /**
   * Function to be executed for Android platform.
   * @param {BuildConfig} build - The build configuration object for Android.
   * @param {PrebuildOptions} options - The options object for Android.
   * @returns {Promise<void>} A promise that resolves when the process completes.
   */
  android: async function (
    build: BuildConfig,
    options: PrebuildOptions,
  ): Promise<void> {
    logger.warn(DEPRECATION_MESSAGE);

    return android(build, options);
  },
});
