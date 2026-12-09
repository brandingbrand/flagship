import * as version from '../version';

import path082 from './0.82';

/**
 * A version-aware path module that provides filesystem path utilities specific to React Native versions.
 * This module automatically selects the appropriate path implementation based on the project's
 * React Native version.
 *
 * @remarks
 * 0.82 is the base: Kotlin on Android, Swift AppDelegate on iOS.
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
}) as typeof path082;
