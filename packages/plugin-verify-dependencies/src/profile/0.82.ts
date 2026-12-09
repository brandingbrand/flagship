import type {DependencyProfile} from '../types';

/**
 * Base dependency profile for React Native 0.82, the oldest supported version.
 * Self-contained: newer profiles spread from this one.
 */
export default {
  /**
   * React core library configuration
   * @property {string} version - The semantic version requirement
   * @property {string[]} capabilities - Required type definitions
   * @property {boolean} required - Indicates this is a required dependency
   * @see {@link https://reactjs.org/}
   */
  react: {
    version: '19.1.1',
    capabilities: ['@types/react'],
    required: true,
  },
  /**
   * React Native core package configuration
   * @property {string} version - The semantic version requirement
   * @property {string[]} capabilities - Required companion packages
   * @property {boolean} required - Indicates this is a required dependency
   * @see {@link https://reactnative.dev/}
   */
  'react-native': {
    version: '^0.82.0',
    capabilities: [
      'react',
      '@react-native/babel-preset',
      '@react-native/metro-config',
    ],
    required: true,
  },
  /**
   * Legacy Metro React Native Babel preset, replaced by @react-native/babel-preset
   * @property {string} version - Artificially high version to prevent usage
   * @property {boolean} devOnly - Development-only dependency
   * @property {boolean} banned - Indicates this package should not be used
   */
  'metro-react-native-babel-preset': {
    version: '1000.0.0',
    devOnly: true,
    banned: true,
  },
  '@babel/core': {
    version: '^7.20.0',
    devOnly: true,
  },
  '@babel/preset-env': {
    version: '^7.20.0',
    devOnly: true,
  },
  '@babel/runtime': {
    version: '^7.20.0',
    devOnly: true,
  },
  /**
   * React Native Metro bundler configuration
   * @property {string} version - The semantic version requirement
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://facebook.github.io/metro/}
   */
  '@react-native/metro-config': {
    version: '^0.82.0',
    devOnly: true,
  },
  /**
   * TypeScript definitions for React
   * @property {string} version - The semantic version requirement
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://www.npmjs.com/package/@types/react}
   */
  '@types/react': {
    version: '^19.1.1',
    devOnly: true,
  },
  /**
   * Types ship with react-native; the community types package must not be used
   * @property {string} version - Artificially high version to prevent usage
   * @property {boolean} devOnly - Development-only dependency
   * @property {boolean} banned - Indicates this package should not be used
   */
  '@types/react-native': {
    version: '1000.0.0',
    devOnly: true,
    banned: true,
  },
  '@brandingbrand/fsapp': {
    version: '>=10 <=13',
    capabilities: [
      'react-native-navigation',
      '@brandingbrand/react-native-app-restart',
      'react-native-device-info',
      '@react-native-async-storage/async-storage',
      'react-native-sensitive-info',
    ],
  },
  /**
   * React Native Navigation package configuration
   * @property {string} version - 8.6.3 is the first release supporting React Native 0.82
   * @see {@link https://github.com/wix/react-native-navigation/pull/8188}
   */
  'react-native-navigation': {
    version: '^8.6.3',
  },
  /**
   * React Native App Restart configuration
   * @property {string} version - The semantic version requirement
   */
  '@brandingbrand/react-native-app-restart': {
    version: '^0.5.0',
  },
  'react-native-device-info': {
    version: '>=10.7.0',
  },
  '@react-native-async-storage/async-storage': {
    version: '>=1.23.1',
  },
  'react-native-sensitive-info': {
    version: '^5.0.0',
  },
  /**
   * React Native Babel preset configuration
   * @property {string} version - The semantic version requirement
   * @property {string[]} capabilities - Required Babel dependencies
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/facebook/react-native/tree/main/packages/babel-preset-react-native}
   */
  '@react-native/babel-preset': {
    version: '^0.82.0',
    capabilities: ['@babel/core', '@babel/preset-env', '@babel/runtime'],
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
    version: '^0.82.0',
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
    version: '^0.82.0',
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
    version: '^20.0.0',
    devOnly: true,
  },
  /**
   * React Native CLI Android Platform package configuration
   * @property {string} version - The semantic version requirement
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/react-native-community/cli#compatibility}
   */
  '@react-native-community/cli-platform-android': {
    version: '^20.0.0',
    devOnly: true,
  },
  /**
   * React Native CLI iOS Platform package configuration
   * @property {string} version - The semantic version requirement
   * @property {boolean} devOnly - Indicates this is a development-only dependency
   * @see {@link https://github.com/react-native-community/cli#compatibility}
   */
  '@react-native-community/cli-platform-ios': {
    version: '^20.0.0',
    devOnly: true,
  },
} satisfies DependencyProfile;
