import {BuildConfig} from '@brandingbrand/code-cli-kit';

/**
 * Configuration object for Android proguard-rules.pro modifications
 */
export default {
  /**
   * Regular expression to match the app proguard-rules.pro file
   */
  __test: /\bandroid\/app\/proguard-rules\.pro$/m,

  /**
   * Appends configured release proguardRules to proguard-rules.pro
   * @param content - The original proguard-rules.pro content
   * @param config - The build configuration object
   * @returns The modified proguard-rules.pro content
   */
  proguardRules: (content: string, config: BuildConfig): string => {
    const rules = config.android.gradle?.appGradle?.release?.proguardRules;
    if (!rules?.length) return content;

    return `${content.replace(/\n*$/, '\n')}${rules.join('\n')}\n`;
  },
};
