/**
 * @jest-environment-options {"requireTemplate": true}
 */

/// <reference types="@brandingbrand/code-jest-config" />

import {type BuildConfig, fs, path} from '@brandingbrand/code-cli-kit';

import {transformers} from '../src/transformers';
import {utf8Transformer} from '../src/transformers/utf-8';
import transform from '../src/transforms/0.82/android/proguard-rules-pro';

const withRules = (proguardRules?: string[]): BuildConfig =>
  ({
    android: {gradle: {appGradle: {release: {proguardRules}}}},
  }) as unknown as BuildConfig;

describe('proguard-rules-pro', () => {
  let content: string;

  beforeAll(async () => {
    content = await fs.readFile(
      path.project.resolve('android', 'app', 'proguard-rules.pro'),
      'utf-8',
    );
  });

  it('matches only the app proguard-rules.pro', () => {
    expect(transform.__test.test('/x/android/app/proguard-rules.pro')).toBe(
      true,
    );
    expect(transform.__test.test('/x/android/lib/proguard-rules.pro')).toBe(
      false,
    );
  });

  it('is dispatched to the utf8 transformer', () => {
    expect(
      transformers.find(t => t.test.test('/x/android/app/proguard-rules.pro'))
        ?.use,
    ).toBe(utf8Transformer);
  });

  it('no-ops when rules unset', () => {
    expect(transform.proguardRules(content, withRules())).toBe(content);
  });

  it('appends rules', () => {
    const result = transform.proguardRules(
      content,
      withRules(['-keep class com.example.** { *; }', '-dontwarn okio.**']),
    );

    expect(result.startsWith(content.trimEnd())).toBe(true);
    expect(result).toMatch(
      /\n-keep class com\.example\.\*\* \{ \*; \}\n-dontwarn okio\.\*\*\n$/,
    );
  });
});
