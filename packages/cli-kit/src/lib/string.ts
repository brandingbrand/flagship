import {StringWarning} from './errors';
import * as logger from './logger';

/**
 * Collection of string-related utilities.
 */
export const string = {
  /**
   * Replaces occurrences of a specified substring or regular expression in the given content
   * with a new substring.
   *
   * Throws a StringWarning if the original content does not contain the specified substring or match the regular expression.
   *
   * @param {string} content - The original content in which replacements are to be made.
   * @param {RegExp | string} oldText - The substring or regular expression to be replaced.
   * @param {string} newText - The new substring that replaces occurrences of the oldText.
   * @returns {string} The content with replacements applied.
   *
   * @throws {StringWarning} Throws a StringWarning if the original content does not contain oldText or match the regular expression.
   *
   * @example
   * ```typescript
   * const originalContent = "Hello, world!";
   * const newText = replace(originalContent, /world/i, "there");
   * console.log(newText); // Output: "Hello, there!"
   * ```
   */
  replace(content: string, oldText: RegExp | string, newText: string): string {
    /**
     * Throws a StringWarning if the original content does not contain the specified substring or match the regular expression.
     *
     * @throws {StringWarning} Throws a StringWarning if the condition is not met.
     */
    if (content.match(oldText) === null) {
      logger.warn(`string does not contain value: ${oldText}`);

      return content;
    }

    /**
     * Replaces occurrences of the specified substring or matches of the regular expression with the new substring.
     *
     * @param {RegExp | string} oldText - The substring or regular expression to be replaced.
     * @param {string} newText - The new substring.
     * @returns {string} The content with replacements applied.
     */
    return content.replace(oldText, newText);
  },

  /**
   * Like `replace` but throws on miss instead of warning; use when a silent miss would ship broken output.
   *
   * @param {string} content - The original content in which replacements are to be made.
   * @param {RegExp | string} oldText - The substring or regular expression to be replaced.
   * @param {string | Function} newText - Replacement; pass a function to insert values verbatim (no `$` pattern expansion).
   * @param {string} [message] - Error message on miss; defaults to `string does not contain value: <oldText>`.
   * @returns {string} The content with replacements applied.
   *
   * @throws {Error} If content does not contain oldText or match the regular expression.
   */
  replaceOrThrow(
    content: string,
    oldText: RegExp | string,
    newText: string | ((substring: string, ...args: any[]) => string),
    message = `string does not contain value: ${oldText}`,
  ): string {
    // String oldText is literal in `replace`; `match` would coerce it to RegExp.
    const found =
      typeof oldText === 'string'
        ? content.includes(oldText)
        : content.search(oldText) !== -1;
    if (!found) {
      throw new Error(message);
    }

    // Overloads split string/fn; branch so TS picks one.
    return typeof newText === 'string'
      ? content.replace(oldText, newText)
      : content.replace(oldText, newText);
  },
};
