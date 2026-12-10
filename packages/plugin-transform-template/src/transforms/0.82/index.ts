import {transforms081} from '../0.81';

import {default as androidGradlePropertiesTransform} from './android/gradle-properties';
import {default as iosAppDelegateSceneTransform} from './ios/app-delegate-scene-swift';
import {default as iosInfoPlistSceneTransform} from './ios/info-plist-scene';
import {default as iosPodfileTransform} from './ios/podfile';

export const transforms082 = {
  ...transforms081,
  androidGradlePropertiesTransform,
  iosPodfileTransform,
  iosAppDelegateSceneTransform,
  iosInfoPlistSceneTransform,
};
