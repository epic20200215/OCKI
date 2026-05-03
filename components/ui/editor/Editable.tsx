import type { ReactNode } from 'react';
import {
  Image,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

type EditableTextProps = {
  editorKey: string;
  style?: StyleProp<TextStyle>;
  children: string;
  numberOfLines?: number;
};

type EditableViewProps = {
  editorKey: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

type EditableImageProps = {
  editorKey: string;
  style?: StyleProp<ViewStyle>;
  source: ImageSourcePropType;
  defaultAssetKey?: string;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
};

export function EditableView({ style, children }: EditableViewProps) {
  return <View style={style}>{children}</View>;
}

export function EditableText({ style, children, numberOfLines }: EditableTextProps) {
  return (
    <Text numberOfLines={numberOfLines} style={style}>
      {children}
    </Text>
  );
}

export function EditableImage({ style, source, resizeMode = 'contain' }: EditableImageProps) {
  return (
    <View style={style}>
      <Image source={source} style={{ width: '100%', height: '100%' }} resizeMode={resizeMode} />
    </View>
  );
}
