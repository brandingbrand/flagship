/**
 * Defines a plugin for @brandingbrand/code-cli-kit.
 * @module Plugin
 */

import {
  type BuildConfig,
  type PrebuildOptions,
  definePlugin,
  withUTF8,
  string,
  withInfoPlist,
  withManifest,
  path,
  fs,
} from '@brandingbrand/code-cli-kit';

import * as permissions from './permissions';
import {CodePluginPermissions} from './types';

type IOSPermissionConfig = NonNullable<
  CodePluginPermissions['codePluginPermissions']['plugin']['ios']
>[number];

/**
 * Throws if any permission is not a handler in the installed
 * react-native-permissions. Its setup.rb only warns and skips unknown names,
 * leaving the pod unlinked.
 * @param {string[]} names - The configured iOS permission names.
 * @returns {Promise<void>} Resolves when all names are known.
 */
async function assertKnownPermissions(names: string[]): Promise<void> {
  const libraryIosDir = path.resolve(
    path.dirname(
      // Project copy first; plugin's own as fallback (peer, so same install)
      require.resolve('react-native-permissions/package.json', {
        paths: [process.cwd(), __dirname],
      }),
    ),
    'ios',
  );

  const known = new Set(
    (await fs.readdir(libraryIosDir, {withFileTypes: true}))
      .filter(it => it.isDirectory() && !it.name.includes('.'))
      .map(it => it.name),
  );

  const unknown = names.filter(it => !known.has(it));

  if (unknown.length) {
    throw Error(
      `[CodePermissionsPluginError]: unknown react-native-permissions iOS permission(s): ${unknown.join(', ')}. Known: ${[...known].join(', ')}.`,
    );
  }
}

/**
 * Builds the Info.plist usage entries for the configured iOS permissions.
 * Throws on missing or blank text, missing purposeKey, and differing texts
 * for one usage key (MediaLibrary and StoreKit share one).
 * @param {IOSPermissionConfig[]} configs - The configured iOS permissions.
 * @returns {Record<string, unknown>} Info.plist entries.
 */
function collectUsageTexts(
  configs: IOSPermissionConfig[],
): Record<string, unknown> {
  const entries: Record<string, unknown> = {};
  const owners: Record<string, string> = {};

  const set = (key: string, value: unknown, owner: string) => {
    if (
      key in entries &&
      JSON.stringify(entries[key]) !== JSON.stringify(value)
    ) {
      throw Error(
        `[CodePermissionsPluginError]: '${owners[key]}' and '${owner}' set different text for '${key}'.`,
      );
    }
    entries[key] = value;
    owners[key] = owner;
  };

  for (const config of configs) {
    const {usageKey} = permissions.ios[config.permission];

    if (!usageKey) continue;

    const text = (config as {text?: unknown}).text;

    if (typeof text !== 'string' || !text.trim()) {
      throw Error(
        `[CodePermissionsPluginError]: '${config.permission}' permission requires non-empty 'text' for '${usageKey}'.`,
      );
    }

    // https://developer.apple.com/documentation/bundleresources/information_property_list/nslocationtemporaryusagedescriptiondictionary
    if (config.permission === 'LocationAccuracy') {
      const {purposeKey} = config as {purposeKey?: unknown};

      if (typeof purposeKey !== 'string' || !purposeKey.trim()) {
        throw Error(
          "[CodePermissionsPluginError]: 'LocationAccuracy' permission requires a 'purposeKey'.",
        );
      }

      set(usageKey, {[purposeKey]: text}, config.permission);
      continue;
    }

    set(usageKey, text, config.permission);

    // react-native-permissions Bluetooth handler requires both keys
    if (config.permission === 'Bluetooth') {
      set('NSBluetoothPeripheralUsageDescription', text, config.permission);
    }
  }

  return entries;
}

/**
 * Defines a plugin with functions for both iOS and Android platforms.
 * @alias module:Plugin
 * @param {BuildConfig & CodePluginPermissions} build - The build configuration object.
 * @param {PrebuildOptions} options - The options object.
 */
export default definePlugin<CodePluginPermissions>({
  /**
   * Function to be executed for iOS platform.
   * @param {BuildConfig & CodePluginPermissions} build - The build configuration object for iOS.
   * @param {PrebuildOptions} options - The options object for iOS.
   * @returns {Promise<void>} A promise that resolves when the process completes.
   */
  ios: async function (
    build: BuildConfig & CodePluginPermissions,
    options: PrebuildOptions,
  ): Promise<void> {
    const iosPermissions = build.codePluginPermissions.plugin.ios;

    if (!iosPermissions?.length) return;

    await assertKnownPermissions(iosPermissions.map(it => it.permission));

    const usageTexts = collectUsageTexts(iosPermissions);

    // Update podspec file with appropriate permissions
    await withUTF8(path.ios.podfile, content => {
      const pods = iosPermissions.map(it => `'${it.permission}'`);

      const setupPodsString = `setup_permissions([
  ${pods.join(',\n  ')}
])`;

      return string.replace(
        content,
        /(.)/m,
        `def node_require(script)
  # Resolve script with node to allow for hoisting
  require Pod::Executable.execute_command('node', ['-p',
    "require.resolve(
      '#{script}',
      {paths: [process.argv[1]]},
    )", __dir__]).strip
end

node_require('react-native-permissions/scripts/setup.rb')

${setupPodsString}

$1`,
      );
    });

    // Update Info.plist with appropriate permissions and texts
    await withInfoPlist(plist => ({...plist, ...usageTexts}));
  },

  /**
   * Function to be executed for Android platform.
   * @param {BuildConfig & CodePluginPermissions} build - The build configuration object for Android.
   * @param {PrebuildOptions} options - The options object for Android.
   * @returns {Promise<void>} A promise that resolves when the process completes.
   */
  android: async function (
    build: BuildConfig & CodePluginPermissions,
    options: PrebuildOptions,
  ): Promise<void> {
    // Check if the Android plugin permissions are defined
    if (!build.codePluginPermissions.plugin.android) return;

    // Update AndroidManifest.xml with appropriate permissions
    await withManifest(xml => {
      if (!xml.manifest['uses-permission']) {
        xml.manifest = {...xml.manifest, 'uses-permission': []};
      }

      // Iterate through Android permissions, filtering out empty strings or objects.
      // An object is a permissible type to extend any permission typings.
      build.codePluginPermissions.plugin.android
        ?.filter(it => typeof it === 'string' && !!it)
        ?.forEach(it => {
          // Push valid permissions to the Android manifest.
          const namespace =
            permissions.androidNamespace[
              it as (typeof permissions.android)[number]
            ] ?? 'android.permission';

          xml.manifest['uses-permission']?.push({
            $: {
              'android:name': `${namespace}.${it}`,
            },
          });
        });
    });
  },
});

export type {CodePluginPermissions};
