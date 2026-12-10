import {BuildConfig, logger, version} from '@brandingbrand/code-cli-kit';
import semver from 'semver';

import podfile072 from '../../0.72/ios/podfile';

/** End of the template's `react_native_post_install(...)` call. */
const POST_INSTALL = /(react_native_post_install\([\s\S]*?\n\s*\)\n)/;

/**
 * Inserts Ruby right after `react_native_post_install(...)` in `post_install`.
 * Throws when the anchor is missing so a required Xcode 27 fix is never silently skipped.
 */
function appendPostInstall(content: string, snippet: string): string {
  if (!POST_INSTALL.test(content)) {
    throw new Error(
      'ios.xcode27: Podfile does not contain react_native_post_install(...); cannot add post_install fix',
    );
  }

  return content.replace(POST_INSTALL, `$1${snippet}`);
}

/**
 * Configuration object for modifying iOS Podfile contents.
 * Extends the base podfile configuration from React Native 0.72
 */
export default {
  ...podfile072,

  /**
   * Warns that newArchEnabled is ignored in RN82+ and returns content unchanged
   * @param content - The contents of the Podfile as a string
   * @param config - The build configuration object
   * @returns The unmodified Podfile contents
   */
  newArchEnabled: (content: string, config: BuildConfig): string => {
    if (config.ios.podfile?.newArchEnabled !== undefined) {
      logger.warn(
        'newArchEnabled is ignored for podfile in React Native 0.82+, you can safely remove from configuration',
      );
    }

    return content;
  },

  /**
   * Raises every pod target, including resource and privacy bundles, to RN's
   * minimum iOS version. Xcode 27 errors on deployment targets below 15.0 and
   * RN only raises native targets (facebook/react-native#58555).
   *
   * Enabled by `ios.xcode27`; opt out with `ios.podfile.podsDeploymentTarget: false`.
   */
  podsDeploymentTarget: (content: string, config: BuildConfig): string => {
    if (
      !config.ios.xcode27 ||
      config.ios.podfile?.podsDeploymentTarget === false
    ) {
      return content;
    }

    return appendPostInstall(
      content,
      `
    # Xcode 27: raise pod targets below the React Native minimum iOS version
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_config|
        if build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_f < min_ios_version_supported.to_f
          build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = min_ios_version_supported
        end
      end
    end
`,
    );
  },

  /**
   * Builds the fmt pod as C++17. fmt 11.0.2 (RN 0.82–0.84) fails with consteval
   * errors on Xcode 26.4+ clang (fmtlib/fmt#4740); RN 0.85+ ships fmt 12.1.0.
   *
   * Enabled by `ios.xcode27`; opt out with `ios.podfile.podsCxxLanguageStandard: false`.
   */
  podsCxxLanguageStandard: (content: string, config: BuildConfig): string => {
    if (
      !config.ios.xcode27 ||
      config.ios.podfile?.podsCxxLanguageStandard === false
    ) {
      return content;
    }

    const rnVersion = semver.coerce(version.getReactNativeVersion());
    const shipsFixedFmt = rnVersion && semver.gte(rnVersion, '0.85.0');
    if (shipsFixedFmt) return content;

    return appendPostInstall(
      content,
      `
    # Xcode 26.4+: fmt 11.0.2 consteval errors under C++20
    installer.pods_project.targets.each do |target|
      next unless target.name == 'fmt'
      target.build_configurations.each do |build_config|
        build_config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
      end
    end
`,
    );
  },
};
