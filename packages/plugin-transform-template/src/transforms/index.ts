import {version} from '@brandingbrand/code-cli-kit';

import {transforms082} from './0.82';
import {transforms088} from './0.88';

/**
 * Export version-specific transforms object that selects correct transforms based on version
 */
export const transforms = version.select({
  '0.82': transforms082,
  '0.88': transforms088,
});
