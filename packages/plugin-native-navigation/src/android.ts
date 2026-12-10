import {
  BuildConfig,
  path,
  PrebuildOptions,
  string,
  withUTF8,
} from '@brandingbrand/code-cli-kit';

/**
 * Configures an Android project for React Native Navigation (>=8.6.3) on React Native 0.82+
 *
 * @param build - Build configuration object containing project settings
 * @param _options - Additional prebuild options (currently unused)
 *
 * This function makes the following modifications:
 * 1. Updates build.gradle to set RNNKotlinVersion
 * 2. Modifies MainActivity to extend NavigationActivity
 * 3. Rewrites MainApplication to extend NavigationApplication, backed by a
 *    NavigationReactNativeHost, per the RNN manual installation docs
 *
 * @see {@link https://wix.github.io/react-native-navigation/docs/installing}
 * @returns Promise that resolves when all modifications are complete
 */
export async function android(build: BuildConfig, _options: PrebuildOptions) {
  await withUTF8(path.android.buildGradle, content => {
    return string.replace(
      content,
      /(\n)(\s+)(kotlinVersion.*)/m,
      `$1$2$3
$2RNNKotlinVersion = kotlinVersion`,
    );
  });

  await withUTF8(path.android.mainActivity(build), content => {
    content = string.replace(
      content,
      /(package.*)/m,
      `$1

import com.reactnativenavigation.NavigationActivity`,
    );

    return string.replace(
      content,
      /class[.\s\S{]*/m,
      `class MainActivity : NavigationActivity() {

}
`,
    );
  });

  /**
   * Rewrites MainApplication.kt to:
   * 1. Extend NavigationApplication instead of Application + ReactApplication
   * 2. Provide a NavigationReactNativeHost, keeping the template's package list
   *    (and anything earlier transforms added to it)
   * 3. Derive reactHost from that host
   * 4. Drop loadReactNative; NavigationApplication.onCreate loads SoLoader and the entry point
   */
  await withUTF8(path.android.mainApplication(build), content => {
    content = string.replace(content, /^import android\.app\.Application\n/m, '');

    content = string.replace(
      content,
      /^import com\.facebook\.react\.ReactApplication\n/m,
      `import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
`,
    );

    content = string.replace(
      content,
      /^import com\.facebook\.react\.ReactNativeApplicationEntryPoint\.loadReactNative\n/m,
      '',
    );

    content = string.replace(
      content,
      /(^import com\.facebook\.react\.defaults\.DefaultReactHost\.getDefaultReactHost\n)/m,
      `$1import com.reactnativenavigation.NavigationApplication
import com.reactnativenavigation.react.NavigationReactNativeHost
`,
    );

    content = string.replace(
      content,
      /class MainApplication\s*:\s*Application\(\)\s*,\s*ReactApplication\s*\{/,
      'class MainApplication : NavigationApplication() {',
    );

    content = string.replace(
      content,
      /override val reactHost: ReactHost by lazy \{\s*getDefaultReactHost\(\s*context = applicationContext,\s*packageList =\s*(PackageList\(this\)\.packages\.apply \{[\s\S]*?\n\s*\}),?\s*\)\s*\}/,
      `override val reactNativeHost: ReactNativeHost =
    object : NavigationReactNativeHost(this) {
      override fun getPackages(): List<ReactPackage> =
        $1

      override fun getJSMainModuleName(): String = "index"

      override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

      override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED

      override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
    }

  override val reactHost: ReactHost
    get() = getDefaultReactHost(this, reactNativeHost)`,
    );

    return string.replace(content, /\n\s*loadReactNative\(this\)/, '');
  });
}
