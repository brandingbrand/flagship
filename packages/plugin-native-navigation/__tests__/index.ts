/**
 * @jest-environment-options {"requireTemplate": true, "fixtures": "fixtures"}
 */

/// <reference types="@brandingbrand/code-jest-config" />

import {fs, path} from '@brandingbrand/code-cli-kit';

import plugin from '../src';

describe('plugin-native-navigation', () => {
  const build = {
    ios: {
      bundleId: 'com.app',
      displayName: 'app',
    },
    android: {
      packageName: 'com.app',
      displayName: 'app',
    },
  };

  it('ios', async () => {
    const rnnBasePath = path.dirname(
      require.resolve('react-native-navigation/package.json', {
        paths: [process.cwd()],
      }),
    );
    const rnnPathFile = path.resolve(
      rnnBasePath,
      'autolink',
      'postlink',
      'path.js',
    );
    const rnnLinkIOS = path.resolve(
      rnnBasePath,
      'autolink',
      'postlink',
      'postLinkIOS.js',
    );

    jest.doMock(rnnLinkIOS, () => jest.fn().mockResolvedValue(undefined));

    await plugin.ios?.(build, {} as any);

    const rnnPath = await fs.readFile(rnnPathFile, 'utf-8');
    const postLinkIOS = require(rnnLinkIOS);

    expect(rnnPath).toContain('mainApplicationKotlin?.replace');
    expect(postLinkIOS).toHaveBeenCalled();
  });

  it('android', async () => {
    await plugin.android?.(build, {} as any);

    const buildGradle = await fs.readFile(path.android.buildGradle, 'utf-8');
    const mainApplication = await fs.readFile(
      path.android.mainApplication(build),
      'utf-8',
    );
    const mainActivity = await fs.readFile(
      path.android.mainActivity(build),
      'utf-8',
    );

    expect(buildGradle).toContain('RNNKotlinVersion = kotlinVersion');
    expect(mainApplication).toBe(`package com.app

import com.facebook.react.PackageList
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.ReactHost
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.reactnativenavigation.NavigationApplication
import com.reactnativenavigation.react.NavigationReactNativeHost

class MainApplication : NavigationApplication() {

  override val reactNativeHost: ReactNativeHost =
    object : NavigationReactNativeHost(this) {
      override fun getPackages(): List<ReactPackage> =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        }

      override fun getJSMainModuleName(): String = "index"

      override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

      override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED

      override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
    }

  override val reactHost: ReactHost
    get() = getDefaultReactHost(this, reactNativeHost)

  override fun onCreate() {
    super.onCreate()
  }
}
`);
    expect(mainActivity).toContain(
      'import com.reactnativenavigation.NavigationActivity',
    );
    expect(mainActivity).toContain(
      'class MainActivity : NavigationActivity() {',
    );
  });
});
