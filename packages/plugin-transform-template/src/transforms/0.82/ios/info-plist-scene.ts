import {BuildConfig, InfoPlist} from '@brandingbrand/code-cli-kit';
import {mergeAndConcat} from 'merge-anything';

/**
 * Xcode 27 (iOS 27 SDK) requires the UIScene lifecycle; apps without it fail to launch.
 */
export default {
  __test: /\bInfo\.plist$/,

  /**
   * Adds a single-scene manifest pointing at the SceneDelegate added to
   * AppDelegate.swift. Enabled by `ios.xcode27`.
   */
  sceneManifest: (content: InfoPlist, config: BuildConfig): InfoPlist => {
    if (!config.ios.xcode27) return content;

    return mergeAndConcat<InfoPlist, InfoPlist[]>(content, {
      UIApplicationSceneManifest: {
        // React Native supports one instance per process
        UIApplicationSupportsMultipleScenes: false,
        UISceneConfigurations: {
          UIWindowSceneSessionRoleApplication: [
            {
              UISceneConfigurationName: 'Default Configuration',
              UISceneDelegateClassName: '$(PRODUCT_MODULE_NAME).SceneDelegate',
            },
          ],
        },
      },
    });
  },
};
