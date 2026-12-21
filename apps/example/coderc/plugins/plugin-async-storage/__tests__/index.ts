/**
 * @jest-environment-options {"requireTemplate": true}
 */

/// <reference types="@brandingbrand/code-jest-config" />

import {fs, path} from '@brandingbrand/code-cli-kit';

import plugin, {POD_PATCH} from '../src';

describe('plugin-async-storage', () => {
  it('ios', async () => {
    await plugin.ios?.(__flagship_code_build_config, {} as any);
    await plugin.ios?.(__flagship_code_build_config, {} as any);

    const podfile = await fs.readFile(path.ios.podfile, 'utf-8');

    expect(podfile.split(POD_PATCH)).toHaveLength(2);
    expect(podfile).toMatch(
      /react_native_post_install\([\s\S]*?\)\n\n\s+# TEMP\(plugin-async-storage\)[\s\S]*?end\n\s+end\n\s+end\nend/,
    );
  });
});
