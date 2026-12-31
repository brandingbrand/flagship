/**
 * @jest-environment-options {"requireTemplate": true}
 */

import {fs, type BuildConfig, path} from '@brandingbrand/code-cli-kit';

import plugin from '../src';
import * as permissions from '../src/permissions';
import type {CodePluginPermissions} from '../src/types';

const buildConfig = (
  plugin: CodePluginPermissions['codePluginPermissions']['plugin'],
): BuildConfig & CodePluginPermissions => ({
  ios: {bundleId: 'com.app', displayName: 'App'},
  android: {packageName: 'com.app', displayName: 'App'},
  codePluginPermissions: {plugin},
});

const iosConfig = (ios: unknown[]) =>
  buildConfig({
    ios: ios as NonNullable<
      CodePluginPermissions['codePluginPermissions']['plugin']['ios']
    >,
  });

const libraryIosHandlers = async () => {
  const dir = path.resolve(
    path.dirname(require.resolve('react-native-permissions/package.json')),
    'ios',
  );

  return (await fs.readdir(dir, {withFileTypes: true}))
    .filter(it => it.isDirectory() && !it.name.includes('.'))
    .map(it => it.name)
    .sort();
};

describe('plugin-permissions', () => {
  it('ios map matches react-native-permissions handlers', async () => {
    expect(Object.keys(permissions.ios).sort()).toEqual(
      await libraryIosHandlers(),
    );
  });

  it.each([
    [
      'unknown name',
      'unknown',
      [{permission: 'BluetoothPeripheral', text: 'x'}],
    ],
    ['renamed name', 'unknown', [{permission: 'PhotoLibraryAdd', text: 'x'}]],
    ['missing text', 'non-empty', [{permission: 'Camera'}]],
    ['empty text', 'non-empty', [{permission: 'Camera', text: ''}]],
    ['whitespace text', 'non-empty', [{permission: 'Camera', text: '   '}]],
    [
      'missing purposeKey',
      'purposeKey',
      [{permission: 'LocationAccuracy', text: 'Precise location'}],
    ],
    [
      'conflicting text for shared key',
      'different text',
      [
        {permission: 'MediaLibrary', text: 'Media'},
        {permission: 'StoreKit', text: 'Store'},
      ],
    ],
  ])('ios throws on %s', async (_, message, ios) => {
    await expect(plugin.ios?.(iosConfig(ios), {} as any)).rejects.toThrow(
      new RegExp(`^\\[CodePermissionsPluginError\\].*${message}`),
    );
  });

  it('ios writes no plist key for permissions without one', async () => {
    await plugin.ios?.(iosConfig([{permission: 'Notifications'}]), {} as any);

    expect(await fs.readFile(path.ios.podfile, 'utf-8')).toContain(
      `setup_permissions([
  'Notifications'
])`,
    );
  });

  it('ios bluetooth writes both usage keys', async () => {
    await plugin.ios?.(
      iosConfig([{permission: 'Bluetooth', text: 'Let me use Bluetooth'}]),
      {} as any,
    );

    const plist = await fs.readFile(path.ios.infoPlist, 'utf-8');

    expect(plist).toContain(`<key>NSBluetoothAlwaysUsageDescription</key>
    <string>Let me use Bluetooth</string>`);
    expect(plist).toContain(`<key>NSBluetoothPeripheralUsageDescription</key>
    <string>Let me use Bluetooth</string>`);
  });

  it('ios allows same text for shared key', async () => {
    await plugin.ios?.(
      iosConfig([
        {permission: 'MediaLibrary', text: 'Let me use your music'},
        {permission: 'StoreKit', text: 'Let me use your music'},
      ]),
      {} as any,
    );

    expect(await fs.readFile(path.ios.infoPlist, 'utf-8'))
      .toContain(`<key>NSAppleMusicUsageDescription</key>
    <string>Let me use your music</string>`);
  });

  it('ios 5.x additions', async () => {
    await plugin.ios?.(
      iosConfig([
        {permission: 'Calendars', text: 'Full calendar'},
        {permission: 'CalendarsWriteOnly', text: 'Add events'},
        {permission: 'PhotoLibraryAddOnly', text: 'Save photos'},
      ]),
      {} as any,
    );

    const plist = await fs.readFile(path.ios.infoPlist, 'utf-8');

    expect(plist).toContain(`<key>NSCalendarsFullAccessUsageDescription</key>
    <string>Full calendar</string>`);
    expect(plist)
      .toContain(`<key>NSCalendarsWriteOnlyAccessUsageDescription</key>
    <string>Add events</string>`);
    expect(plist).toContain(`<key>NSPhotoLibraryAddUsageDescription</key>
    <string>Save photos</string>`);
    expect(await fs.readFile(path.ios.podfile, 'utf-8')).toContain(
      `setup_permissions([
  'Calendars',
  'CalendarsWriteOnly',
  'PhotoLibraryAddOnly'
])`,
    );
  });

  it('ios', async () => {
    const config: BuildConfig & CodePluginPermissions = {
      ios: {
        bundleId: 'com.app',
        displayName: 'App',
      },
      android: {
        packageName: 'com.app',
        displayName: 'App',
      },
      codePluginPermissions: {
        plugin: {
          ios: [
            {
              permission: 'AppTrackingTransparency',
              text: 'Let me use your ad identifier',
            },
            {
              permission: 'LocationAccuracy',
              purposeKey: 'full-accuracy',
              text: 'Let me use your precise location temporarily',
            },
          ],
        },
      },
    };

    await plugin.ios?.(config, {} as any);

    expect(await fs.readFile(path.ios.podfile, 'utf-8'))
      .toContain(`setup_permissions([
  'AppTrackingTransparency',
  'LocationAccuracy'
])`);
    expect(await fs.readFile(path.ios.infoPlist, 'utf-8'))
      .toContain(`<key>NSUserTrackingUsageDescription</key>
    <string>Let me use your ad identifier</string>`);
    expect(await fs.readFile(path.ios.infoPlist, 'utf-8'))
      .toContain(`<key>NSLocationTemporaryUsageDescriptionDictionary</key>
    <dict>
      <key>full-accuracy</key>
      <string>Let me use your precise location temporarily</string>
    </dict>`);
  });

  it('android', async () => {
    const config: BuildConfig & CodePluginPermissions = {
      ios: {
        bundleId: 'com.app',
        displayName: 'App',
      },
      android: {
        packageName: 'com.app',
        displayName: 'App',
      },
      codePluginPermissions: {
        plugin: {
          android: ['CAMERA'],
        },
      },
    };

    await plugin.android?.(config, {} as any);

    expect(await fs.readFile(path.android.androidManifest, 'utf-8')).toContain(
      '<uses-permission android:name="android.permission.CAMERA"/>',
    );
  });

  it('android voicemail uses its own namespace', async () => {
    await plugin.android?.(
      buildConfig({
        android: ['ADD_VOICEMAIL', 'READ_MEDIA_VISUAL_USER_SELECTED'],
      }),
      {} as any,
    );

    const manifest = await fs.readFile(path.android.androidManifest, 'utf-8');

    expect(manifest).toContain(
      '<uses-permission android:name="com.android.voicemail.permission.ADD_VOICEMAIL"/>',
    );
    expect(manifest).toContain(
      '<uses-permission android:name="android.permission.READ_MEDIA_VISUAL_USER_SELECTED"/>',
    );
  });
});
