import {BuildConfig} from '@brandingbrand/code-cli-kit';

/**
 * Matches the window creation and React Native start in the template's
 * `didFinishLaunchingWithOptions`; capture 1 is the module name.
 */
const START_REACT_NATIVE =
  /\n[ \t]*window = UIWindow\(frame: UIScreen\.main\.bounds\)\n\s*factory\.startReactNative\(\s*withModuleName: "([^"]+)",\s*in: window,\s*launchOptions: launchOptions\s*\)\n/;

/** SceneDelegate reads the factory off AppDelegate. */
const FACTORY_PROPERTY = /\bvar reactNativeFactory: RCTReactNativeFactory\?/;

/**
 * Builds the SceneDelegate class appended to AppDelegate.swift.
 *
 * Backport of RN 0.88's scene support: RN 0.82–0.87 lack the
 * `connectionOptions:` factory overload and `RCTLinkingManager` scene methods,
 * so connection options are mapped to launch options (cold-launch links)
 * and warm links forward to the `application` linking methods.
 */
const sceneDelegate = (moduleName: string): string => `
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard
      let windowScene = scene as? UIWindowScene,
      let appDelegate = UIApplication.shared.delegate as? AppDelegate
    else { return }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    // React Native still reads the window from the app delegate
    appDelegate.window = window

    appDelegate.reactNativeFactory?.startReactNative(
      withModuleName: "${moduleName}",
      in: window,
      launchOptions: SceneDelegate.launchOptions(from: connectionOptions)
    )
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    guard let url = URLContexts.first?.url else { return }
    _ = RCTLinkingManager.application(UIApplication.shared, open: url, options: [:])
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    _ = RCTLinkingManager.application(
      UIApplication.shared,
      continue: userActivity,
      restorationHandler: { _ in }
    )
  }

  /// Maps scene connection options to launch options so Linking.getInitialURL() works on cold launch.
  static func launchOptions(
    from connectionOptions: UIScene.ConnectionOptions
  ) -> [UIApplication.LaunchOptionsKey: Any] {
    var launchOptions: [UIApplication.LaunchOptionsKey: Any] = [:]
    if let url = connectionOptions.urlContexts.first?.url {
      launchOptions[.url] = url
    }
    if let userActivity = connectionOptions.userActivities.first {
      launchOptions[.userActivityDictionary] = [
        UIApplication.LaunchOptionsKey.userActivityType: userActivity.activityType,
        "UIApplicationLaunchOptionsUserActivityKey": userActivity,
      ]
    }
    return launchOptions
  }
}
`;

/**
 * Xcode 27 (iOS 27 SDK) requires the UIScene lifecycle; apps without it fail to launch.
 */
export default {
  /**
   * Throws when `react-native-navigation` is installed: its postlink owns
   * AppDelegate.swift and has no UIScene support yet.
   */
  __test: (destFile: string, deps: string[], config: BuildConfig): boolean => {
    if (!/\bAppDelegate\.swift$/.test(destFile)) return false;

    if (config.ios.xcode27 && deps.includes('react-native-navigation')) {
      throw new Error(
        'ios.xcode27: react-native-navigation does not support the UIScene lifecycle',
      );
    }

    return true;
  },

  /**
   * Moves window creation and React Native start into a SceneDelegate and
   * adds warm/cold deep link handling. Enabled by `ios.xcode27`.
   *
   * Throws when the template no longer matches: a scene manifest without a
   * SceneDelegate launches to a black screen.
   */
  sceneDelegate: (content: string, config: BuildConfig): string => {
    if (!config.ios.xcode27) return content;

    const match = content.match(START_REACT_NATIVE);

    if (!match || !FACTORY_PROPERTY.test(content)) {
      throw new Error(
        'ios.xcode27: AppDelegate.swift does not match the expected React Native template; cannot add SceneDelegate',
      );
    }

    const moduleName = match[1] as string;

    return `${content.replace(START_REACT_NATIVE, '').trimEnd()}\n${sceneDelegate(moduleName)}`;
  },
};
