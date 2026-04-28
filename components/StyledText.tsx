import { Platform } from 'react-native';

import { Text, type TextProps } from './Themed';

const mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export function MonoText(props: TextProps) {
  return <Text {...props} style={[props.style, { fontFamily: mono }]} />;
}
