/// <reference types="@brandingbrand/code-jest-config" />

import fs from 'fs';
import path from 'path';

import type {BuildConfig, InfoPlist} from '@brandingbrand/code-cli-kit';

import appDelegateLinking from '../src/transforms/0.79/ios/app-delegate-swift';
import appDelegateScene from '../src/transforms/0.82/ios/app-delegate-scene-swift';
import infoPlistScene from '../src/transforms/0.82/ios/info-plist-scene';
import podfile from '../src/transforms/0.82/ios/podfile';

const templates = path.join(
  require.resolve('@brandingbrand/code-templates/package.json'),
  '..',
  'react-native',
);

const readTemplate = (rn: string, file: string) =>
  fs.readFileSync(path.join(templates, rn, 'ios', file), 'utf-8');

const buildConfig = (ios: Partial<BuildConfig['ios']> = {}): BuildConfig =>
  ({
    ...__flagship_code_build_config,
    ios: {...__flagship_code_build_config.ios, ...ios},
  }) as BuildConfig;

const xcode27 = buildConfig({xcode27: true});

describe.each(['0.82', '0.83', '0.84', '0.85', '0.86'])(
  'xcode27 transforms (RN %s)',
  rn => {
    beforeEach(() => {
      (global as any).FLAGSHIP_CODE_REACT_NATIVE_VERSION = rn;
    });

    afterEach(() => {
      delete (global as any).FLAGSHIP_CODE_REACT_NATIVE_VERSION;
    });

    describe('AppDelegate.swift', () => {
      const template = readTemplate(rn, 'app/AppDelegate.swift');

      it('is unchanged without xcode27', () => {
        expect(appDelegateScene.sceneDelegate(template, buildConfig())).toBe(
          template,
        );
      });

      it('moves React Native start into a SceneDelegate', () => {
        const result = appDelegateScene.sceneDelegate(template, xcode27);
        const appDelegate = result.slice(0, result.indexOf('class SceneDelegate'));

        expect(appDelegate).not.toContain('UIScreen.main.bounds');
        expect(appDelegate).not.toContain('startReactNative');
        expect(appDelegate).toContain('reactNativeFactory = factory\n\n    return true');
        expect(result).toContain(
          'class SceneDelegate: UIResponder, UIWindowSceneDelegate {',
        );
        expect(result).toContain('withModuleName: "app"');
        expect(result).toContain('appDelegate.window = window');
        expect(result).toContain(
          'launchOptions: SceneDelegate.launchOptions(from: connectionOptions)',
        );
      });

      it('handles warm and cold launch deep links', () => {
        const result = appDelegateScene.sceneDelegate(template, xcode27);

        expect(result).toContain('openURLContexts URLContexts: Set<UIOpenURLContext>');
        expect(result).toContain('continue userActivity: NSUserActivity');
        expect(result).toContain('launchOptions[.url] = url');
        expect(result).toContain('launchOptions[.userActivityDictionary]');
      });

      it('runs after the urlScheme linking delegate', () => {
        const config = buildConfig({
          xcode27: true,
          plist: {urlScheme: {scheme: 'app'}},
        });
        const linked = appDelegateLinking.linkingDelegate(
          template,
          config,
          {} as any,
        );
        const result = appDelegateScene.sceneDelegate(linked, config);

        expect(result).toContain('open url: URL,');
        expect(result).toContain('class SceneDelegate');
      });

      it('throws when the template does not match', () => {
        expect(() =>
          appDelegateScene.sceneDelegate('class AppDelegate {}', xcode27),
        ).toThrow(/ios\.xcode27/);
      });

      it('throws with react-native-navigation', () => {
        expect(() =>
          appDelegateScene.__test(
            'ios/app/AppDelegate.swift',
            ['react-native-navigation'],
            xcode27,
          ),
        ).toThrow(/ios\.xcode27/);
      });

      it('allows react-native-navigation without xcode27', () => {
        expect(
          appDelegateScene.__test(
            'ios/app/AppDelegate.swift',
            ['react-native-navigation'],
            buildConfig(),
          ),
        ).toBe(true);
      });
    });

    describe('Info.plist', () => {
      it('is unchanged without xcode27', () => {
        const plist = {CFBundleName: 'app'} as InfoPlist;

        expect(infoPlistScene.sceneManifest(plist, buildConfig())).toBe(plist);
      });

      it('adds a single-scene manifest', () => {
        const result = infoPlistScene.sceneManifest(
          {CFBundleName: 'app'} as InfoPlist,
          xcode27,
        );

        expect(result.UIApplicationSceneManifest).toEqual({
          UIApplicationSupportsMultipleScenes: false,
          UISceneConfigurations: {
            UIWindowSceneSessionRoleApplication: [
              {
                UISceneConfigurationName: 'Default Configuration',
                UISceneDelegateClassName:
                  '$(PRODUCT_MODULE_NAME).SceneDelegate',
              },
            ],
          },
        });
      });
    });

    describe('Podfile', () => {
      const template = readTemplate(rn, 'Podfile');
      const fmtFixed = rn === '0.85' || rn === '0.86';

      it('is unchanged without xcode27', () => {
        expect(podfile.podsDeploymentTarget(template, buildConfig())).toBe(
          template,
        );
        expect(podfile.podsCxxLanguageStandard(template, buildConfig())).toBe(
          template,
        );
      });

      it('raises pod deployment targets in post_install', () => {
        const result = podfile.podsDeploymentTarget(template, xcode27);

        expect(result).toMatch(
          /react_native_post_install\([\s\S]*?\n\s*\)\n\n\s*# Xcode 27: raise pod targets/,
        );
        expect(result).toContain(
          "build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = min_ios_version_supported",
        );
      });

      it(`${fmtFixed ? 'skips' : 'adds'} the fmt C++17 fix`, () => {
        const result = podfile.podsCxxLanguageStandard(template, xcode27);

        if (fmtFixed) {
          expect(result).toBe(template);
        } else {
          expect(result).toContain("next unless target.name == 'fmt'");
          expect(result).toContain(
            "build_config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'",
          );
        }
      });

      it('supports opting out of podfile fixes', () => {
        const config = buildConfig({
          xcode27: true,
          podfile: {podsDeploymentTarget: false, podsCxxLanguageStandard: false},
        });

        expect(podfile.podsDeploymentTarget(template, config)).toBe(template);
        expect(podfile.podsCxxLanguageStandard(template, config)).toBe(
          template,
        );
      });

      it('throws when post_install is missing', () => {
        expect(() => podfile.podsDeploymentTarget('', xcode27)).toThrow(
          /ios\.xcode27/,
        );
      });
    });
  },
);
