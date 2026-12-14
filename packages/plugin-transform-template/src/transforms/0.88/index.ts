import {transforms082} from '../0.82';

// 0.88 iOS template moved to UIScene: SceneDelegate.swift already routes URLs
// and user activities through RCTLinkingManager, and AppDelegate.swift no
// longer imports React. Injecting application(_:open:options:) there is dead
// code and fails to compile, so the AppDelegate linking transform is dropped.
const {iosAppDelegateTransform, ...transforms} = transforms082;

export const transforms088 = transforms;
