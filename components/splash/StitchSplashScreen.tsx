import { Image, Platform, StatusBar, StyleSheet, View } from 'react-native';

import { OckiTheme } from '@/constants/OckiTheme';

const BG = OckiTheme.color.surfaceBackground;
const START_IMAGE_SOURCE = require('../../assets/images/ocki-start.png');

export function StitchSplashScreen() {
  return (
    <View style={styles.root} accessibilityLabel="OCKI splash">
      <StatusBar
        barStyle="dark-content"
        backgroundColor={BG}
        translucent={Platform.OS === 'android'}
      />
      <Image source={START_IMAGE_SOURCE} style={styles.fullscreenImage} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  fullscreenImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
});
