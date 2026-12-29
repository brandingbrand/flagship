import path082, {resolvePathFromProject} from './0.82';

/**
 * 0.88 iOS template moved to UIScene: React startup and URL handling live in
 * SceneDelegate.swift, not AppDelegate.swift.
 *
 * @module paths
 */
export default {
  ...path082,

  ios: {
    ...path082.ios,

    /**
     * Gets the path to SceneDelegate.swift, which hosts React startup and URL handling.
     *
     * @returns {string} Absolute path to "ios/app/SceneDelegate.swift"
     */
    sceneDelegate: resolvePathFromProject('ios', 'app', 'SceneDelegate.swift'),
  },
};
