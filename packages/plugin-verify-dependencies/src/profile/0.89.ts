import type {DependencyProfile} from '../types';

import {default as profile088} from './0.88';

/**
 * cli >=21 depends on cli-platform-android/ios directly (template no longer
 * lists them), so drop the entries inherited from 0.82.
 */
const {
  '@react-native-community/cli-platform-android': _cliPlatformAndroid,
  '@react-native-community/cli-platform-ios': _cliPlatformIos,
  ...inherited
} = profile088;

export default {
  ...inherited,
  /**
   * React Native core package configuration
   * @property {string} version - The semantic version requirement
   * @property {string[]} capabilities - Required companion packages
   * @property {boolean} required - Indicates this is a required dependency
   * @see {@link https://reactnative.dev/}
   */
  'react-native': {
    version: '^0.89.0',
    capabilities: [
      'react',
      '@react-native/babel-preset',
      '@react-native/metro-config',
    ],
    required: true,
  },
  /**
   * React Native Babel preset configuration
   * @property {string} version - The semantic version requirement
   * @property {string[]} capabilities - Required Babel dependencies
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/facebook/react-native/tree/main/packages/babel-preset-react-native}
   */
  '@react-native/babel-preset': {
    version: '^0.89.0',
    capabilities: ['@babel/core', '@babel/preset-env', '@babel/runtime'],
    devOnly: true,
  },
  /**
   * React Native Metro bundler configuration
   * @property {string} version - The semantic version requirement
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://facebook.github.io/metro/}
   */
  '@react-native/metro-config': {
    version: '^0.89.0',
    devOnly: true,
  },
  /**
   * React Native Jest preset (split out of react-native in 0.85)
   * @property {string} version - The semantic version requirement
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/facebook/react-native/tree/main/packages/jest-preset}
   */
  '@react-native/jest-preset': {
    version: '^0.89.0',
    devOnly: true,
  },
  /**
   * React Native ESLint configuration
   * @property {string} version - The semantic version requirement
   * @property {string[]} capabilities - Required ESLint dependencies
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/facebook/react-native/tree/main/packages/eslint-config-react-native}
   */
  '@react-native/eslint-config': {
    version: '^0.89.0',
    capabilities: ['eslint', 'prettier'],
    devOnly: true,
  },
  /**
   * Typescript base configuration for React Native
   * @property {string} version - The semantic version requirement
   * @property {string[]} capabilities - Required type definitions
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/facebook/react-native/tree/main/packages/typescript-config}
   */
  '@react-native/typescript-config': {
    version: '^0.89.0',
    capabilities: ['typescript'],
    devOnly: true,
  },
  /**
   * React Native CLI Core package configuration
   * @property {string} version - The semantic version requirement
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/react-native-community/cli#compatibility}
   */
  '@react-native-community/cli': {
    version: '^21.0.0',
    devOnly: true,
  },
} satisfies DependencyProfile;
