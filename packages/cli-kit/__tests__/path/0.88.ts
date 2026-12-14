import path082 from '../../src/lib/path/0.82';
import path088 from '../../src/lib/path/0.88';

describe('path 0.88', () => {
  it('should have an ios.sceneDelegate that returns the path to ios/app/SceneDelegate.swift', () => {
    expect(path088.ios.sceneDelegate).toEqual(
      expect.stringMatching(/.*ios\/app\/SceneDelegate\.swift$/),
    );
  });

  it('should keep 0.82 ios paths', () => {
    expect(path088.ios.appDelegate).toEqual(path082.ios.appDelegate);
    expect(path088.ios.podfile).toEqual(path082.ios.podfile);
  });
});
