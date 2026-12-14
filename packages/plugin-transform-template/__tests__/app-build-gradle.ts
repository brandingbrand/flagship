/**
 * @jest-environment-options {"requireTemplate": true}
 */

/// <reference types="@brandingbrand/code-jest-config" />

import {type BuildConfig, fs, path} from '@brandingbrand/code-cli-kit';

import transform from '../src/transforms/0.82/android/app-build-gradle';

const withRelease = (
  release: NonNullable<
    NonNullable<BuildConfig['android']['gradle']>['appGradle']
  >['release'],
): BuildConfig =>
  ({android: {gradle: {appGradle: {release}}}}) as unknown as BuildConfig;

describe('app-build-gradle release minification', () => {
  let content: string;

  beforeAll(async () => {
    content = await fs.readFile(
      path.project.resolve('android', 'app', 'build.gradle'),
      'utf-8',
    );
  });

  it('no-ops when release unset', () => {
    const config = withRelease(undefined);

    expect(transform.minifyEnabled(content, config)).toBe(content);
    expect(transform.shrinkResources(content, config)).toBe(content);
    expect(transform.proguardFiles(content, config)).toBe(content);
  });

  it('sets enableProguardInReleaseBuilds', () => {
    const enabled = transform.minifyEnabled(
      content,
      withRelease({minifyEnabled: true}),
    );

    expect(enabled).toContain('def enableProguardInReleaseBuilds = true');
    expect(
      transform.minifyEnabled(enabled, withRelease({minifyEnabled: false})),
    ).toContain('def enableProguardInReleaseBuilds = false');
  });

  it('adds shrinkResources under minifyEnabled', () => {
    expect(
      transform.shrinkResources(
        content,
        withRelease({minifyEnabled: true, shrinkResources: true}),
      ),
    ).toMatch(
      /\n(\s+)minifyEnabled enableProguardInReleaseBuilds\n\1shrinkResources true\n/,
    );
  });

  it('throws when shrinkResources set without minifyEnabled', () => {
    expect(() =>
      transform.shrinkResources(content, withRelease({shrinkResources: true})),
    ).toThrow('requires "minifyEnabled: true"');
    expect(() =>
      transform.shrinkResources(
        content,
        withRelease({minifyEnabled: false, shrinkResources: true}),
      ),
    ).toThrow('requires "minifyEnabled: true"');
  });

  it('swaps default proguard file', () => {
    expect(
      transform.proguardFiles(
        content,
        withRelease({defaultProguardFile: 'proguard-android-optimize.txt'}),
      ),
    ).toContain(
      'proguardFiles getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro"\n',
    );
  });

  it('appends extra proguard files relative to android/app', async () => {
    await fs.mkdir(path.project.resolve('proguard'), {recursive: true});
    await fs.writeFile(path.project.resolve('proguard', 'extra.pro'), '');

    expect(
      transform.proguardFiles(
        content,
        withRelease({proguardFiles: ['proguard/extra.pro']}),
      ),
    ).toMatch(
      /proguardFiles getDefaultProguardFile\("[^"]+"\), "proguard-rules\.pro", '\.\.\/\.\.\/proguard\/extra\.pro'\n/,
    );
  });

  it('inserts proguard paths with $ as non-interpolated groovy strings', async () => {
    await fs.mkdir(path.project.resolve('proguard'), {recursive: true});
    await fs.writeFile(path.project.resolve('proguard', '$&.pro'), '');

    expect(
      transform.proguardFiles(
        content,
        withRelease({proguardFiles: ['proguard/$&.pro']}),
      ),
    ).toContain(`"proguard-rules.pro", '../../proguard/$&.pro'\n`);
  });

  it('escapes single quotes in proguard paths', async () => {
    await fs.mkdir(path.project.resolve('proguard'), {recursive: true});
    await fs.writeFile(path.project.resolve('proguard', "it's.pro"), '');

    expect(
      transform.proguardFiles(
        content,
        withRelease({proguardFiles: ["proguard/it's.pro"]}),
      ),
    ).toContain(`"proguard-rules.pro", '../../proguard/it\\'s.pro'\n`);
  });

  it('throws when extra proguard file missing', () => {
    expect(() =>
      transform.proguardFiles(
        content,
        withRelease({proguardFiles: ['does/not/exist.pro']}),
      ),
    ).toThrow('does not exist');
  });

  it('throws when anchors missing', () => {
    const release = withRelease({
      minifyEnabled: true,
      shrinkResources: true,
      defaultProguardFile: 'proguard-android.txt',
    });

    expect(() => transform.minifyEnabled('', release)).toThrow(
      'anchor not found',
    );
    expect(() => transform.shrinkResources('', release)).toThrow(
      'anchor not found',
    );
    expect(() => transform.proguardFiles('', release)).toThrow(
      'anchor not found',
    );
  });
});
