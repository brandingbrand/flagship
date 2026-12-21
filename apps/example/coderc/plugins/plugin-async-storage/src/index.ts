/**
 * TEMP: remove once @react-native-async-storage/async-storage ships a podspec
 * whose iOS platform matches RN's min. v3.1.1 pins `:ios => "13.0"`. RN's
 * `react_native_post_install` bumps pod native targets to its min, but not
 * resource bundle targets, so `AsyncStorage-AsyncStorage_resources` stays 13.0.
 * @module Plugin
 */

import {definePlugin, path, string, withUTF8} from '@brandingbrand/code-cli-kit';

export const POD_PATCH = `
    # TEMP(plugin-async-storage): align AsyncStorage resource bundle deployment target w/ RN min
    installer.pods_project.targets.each do |target|
      next unless target.name == 'AsyncStorage-AsyncStorage_resources'
      target.build_configurations.each do |build_config|
        build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = min_ios_version_supported
      end
    end
`;

export default definePlugin({
  ios: async function (): Promise<void> {
    await withUTF8(path.ios.podfile, content => {
      if (content.includes(POD_PATCH)) return content;

      return string.replace(
        content,
        /(\n\s*react_native_post_install\([\s\S]*?\n\s*\)\n)/m,
        `$1${POD_PATCH}`,
      );
    });
  },

  android: async function (): Promise<void> {},
});
