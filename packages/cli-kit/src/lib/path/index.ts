import * as version from '../version';

import path082 from './0.82';
import path088 from './0.88';

type Path = typeof path082 & {
  ios: Partial<Pick<(typeof path088)['ios'], 'sceneDelegate'>>;
};

/**
 * A version-aware path module that provides filesystem path utilities specific to React Native versions.
 * This module automatically selects the appropriate path implementation based on the project's
 * React Native version.
 *
 * @remarks
 * 0.82 is the base: Kotlin on Android, Swift AppDelegate on iOS.
 * 0.88 adds `ios.sceneDelegate` (UIScene template); undefined below 0.88.
 *
 * @example
 * ```ts
 * import path from './path';
 *
 * // Access iOS paths
 * const iosPath = path.ios.appDelegate;
 *
 * // Access Android paths
 * const androidPath = path.android.mainActivity(config);
 * ```
 *
 * @returns A version-specific path module with platform-specific utilities
 */
export default version.select({
  '0.82': path082,
  '0.88': path088,
}) as Path;
