import fs from 'fs';
import type {
  EnvironmentContext,
  JestEnvironmentConfig,
} from '@jest/environment';
import {TestEnvironment} from 'jest-environment-node';
import fse from 'fs-extra';
import path from 'path';
import temp from 'temp';
import semver from 'semver';

/**
 * Custom Jest environment for testing purposes with additional setup and teardown logic.
 *
 * @extends TestEnvironment
 */
export default class CustomEnvironment extends TestEnvironment {
  /**
   * Options provided to the environment.
   *
   * @type {Record<string, unknown>}
   */
  options: Record<string, unknown>;

  /**
   * Path to the current test file.
   *
   * @type {string}
   */
  testPath: string;

  /**
   * Creates an instance of CustomEnvironment.
   *
   * @param {JestEnvironmentConfig} config - Jest environment configuration.
   * @param {EnvironmentContext} context - Environment context.
   */
  constructor(config: JestEnvironmentConfig, context: EnvironmentContext) {
    super(config, context);
    this.options = config.projectConfig.testEnvironmentOptions;
    this.testPath = context.testPath;

    // Initialize the temp directory tracker
    temp.track();
  }

  async setupTemplate(dir: string) {
    // The default template version can be overridden through the environment
    // so CI can run the same suites against every supported template version.
    // An explicit per-file `reactNativeVersion` option always wins.
    const {
      fixtures,
      reactNativeVersion = process.env.FLAGSHIP_CODE_TEST_RN_VERSION ?? '0.72',
    } = this.options;

    // Override the getReactNativeVersion logic to early exit with provided version
    this.global.FLAGSHIP_CODE_REACT_NATIVE_VERSION = reactNativeVersion;

    const getTemplatePath = (
      templateType: string,
      platform: 'ios' | 'android' | undefined,
      version: string,
    ): string => {
      const coercedVersion = semver.coerce(version);
      if (!coercedVersion) {
        throw new Error(`Invalid version string: ${version}`);
      }

      // Try each possible minor version down to 0
      for (
        let minorVersion = semver.minor(coercedVersion);
        minorVersion >= 0;
        minorVersion--
      ) {
        const tryVersion = `${semver.major(coercedVersion)}.${minorVersion}`;
        let tryPath;

        if (platform) {
          tryPath = path.join(
            require.resolve('@brandingbrand/code-templates/package.json'),
            '..',
            templateType,
            tryVersion,
            platform,
          );
        } else {
          tryPath = path.join(
            require.resolve('@brandingbrand/code-templates/package.json'),
            '..',
            templateType,
            tryVersion,
          );
        }

        if (fs.existsSync(tryPath)) {
          return tryPath;
        }
      }

      throw new Error(
        `Template not found for ${templateType} ${platform} v${version}`,
      );
    };

    const ios = getTemplatePath(
      'react-native',
      'ios',
      reactNativeVersion as string,
    );
    const android = getTemplatePath(
      'react-native',
      'android',
      reactNativeVersion as string,
    );
    // Resolve per platform, matching plugin-transform-template: a version may
    // carry supporting files for one platform only (0.85 has ios, not android).
    const iosSupportFiles = getTemplatePath(
      'supporting-files',
      'ios',
      reactNativeVersion as string,
    );
    const androidSupportFiles = getTemplatePath(
      'supporting-files',
      'android',
      reactNativeVersion as string,
    );

    // Create "ios" and "android" directories
    await fse.mkdir(path.resolve(dir, 'ios'));
    await fse.mkdir(path.resolve(dir, 'android'));

    // Copy template files to the temporary directory
    await fse.copy(ios, path.resolve(dir, 'ios'));
    await fse.copy(android, path.resolve(dir, 'android'));
    await fse.copy(iosSupportFiles, path.resolve(dir, 'ios'));
    await fse.copy(androidSupportFiles, path.resolve(dir, 'android'));

    // Create a package.json file in the temporary directory
    // This is necessary for some code-cli-kit tools which read the project package.json
    await fse.writeFile(
      path.resolve(dir, 'package.json'),
      JSON.stringify({name: 'test-project', version: '1.0.0'}, null, 2),
    );

    // Copy fixtures if provided
    if (fixtures && typeof fixtures === 'string') {
      await fse.copy(path.resolve(path.dirname(this.testPath), fixtures), dir);
    }
  }

  /**
   * Perform additional setup before each test suite.
   *
   * @returns {Promise<void>} A Promise that resolves once the setup is complete.
   */
  async setup() {
    const {requireTemplate} = this.options;

    if (!requireTemplate) return super.setup();

    // Create a temporary directory
    const dir = temp.mkdirSync();

    // Set a global variable to store the fixture path
    this.global.__flagship_code_fixture_path = dir;

    // Set a global function to reset the fixture
    this.global.resetFixture = async () => {
      // Do this step outside of the perview of `temp` to avoid issues with changing the project root dir.
      // code-cli-kit caches the project root path independently, so we need to make sure it stays consistent.
      await fse.rm(dir, {recursive: true, force: true});
      await fse.mkdir(dir, {recursive: true});
      await this.setupTemplate(dir);
    };

    // Set up the template in the temporary directory
    await this.setupTemplate(dir);

    // Continue with the regular Jest setup
    await super.setup();
  }

  /**
   * Perform additional teardown after each test suite.
   *
   * @returns {Promise<void>} A Promise that resolves once the teardown is complete.
   */
  async teardown() {
    const {requireTemplate} = this.options;

    if (!requireTemplate) return super.teardown();

    // Cleanup the temporary directory
    temp.cleanupSync();

    // Continue with the regular Jest teardown
    await super.teardown();
  }

  /**
   * Get the VM context.
   *
   * @returns {object} The VM context.
   */
  getVmContext() {
    return super.getVmContext();
  }
}
