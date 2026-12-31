import {version} from '@brandingbrand/code-cli-kit';

import type {DependencyProfile} from '../types';

import profile082 from './0.82';
import profile083 from './0.83';
import profile084 from './0.84';
import profile085 from './0.85';
import profile086 from './0.86';
import profile087 from './0.87';
import profile088 from './0.88';
import profile089 from './0.89';

/**
 * A version-aware profile module that provides dependency configurations specific to React Native versions.
 * This module automatically selects the appropriate profile implementation based on the project's
 * React Native version.
 *
 * @remarks
 * 0.82 is the self-contained base; each newer profile spreads the previous one.
 *
 * @example
 * ```ts
 * import profile from './profile';
 *
 * // Access package configurations
 * const reactNativeConfig = profile['react-native'];
 * const babelPresetConfig = profile['@react-native/babel-preset'];
 * ```
 *
 * @returns A version-specific profile module with package dependency configurations
 */
export const profiles = {
  '0.82': profile082,
  '0.83': profile083,
  '0.84': profile084,
  '0.85': profile085,
  '0.86': profile086,
  '0.87': profile087,
  '0.88': profile088,
  '0.89': profile089,
} as const satisfies Record<string, DependencyProfile>;

export function getProfile(rnVersion: string): DependencyProfile | undefined {
  return profiles[rnVersion as keyof typeof profiles] || undefined;
}

export default version.select(profiles) as DependencyProfile;
