import React, {type ReactNode} from 'react';
import {Image, StyleProp, StyleSheet, View, ViewStyle} from 'react-native';
import assets from '../assets';
import {createStyleSheet} from '../lib/theme';
import {Text} from './Text';

export interface HeaderProps {
  style?: StyleProp<ViewStyle>;
}

const Header = (props: HeaderProps): ReactNode => {
  const styles = useStyles();
  return (
    <View style={[styles.background, props.style]}>
      <Image
        source={assets.logo}
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, styles.logo]}
      />
      <Text type="primary" style={styles.title}>
        Welcome to
        {'\n'}
        Flagship Code™
      </Text>
    </View>
  );
};

const useStyles = createStyleSheet(palette => ({
  background: {
    backgroundColor: palette.bg,
    paddingTop: 64,
    paddingBottom: 48,
    paddingHorizontal: 32,
    overflow: 'hidden',
  },
  logo: {
    width: undefined,
    height: undefined,
    opacity: 0.25,
    marginBottom: -256,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
}));

export default Header;
