import { Image, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';


import { sketchCardShadow, thickBorder } from '@/constants/OckiTheme';


type Props = {
  size?: number;
  withShadow?: boolean;
};

export type UserAvatarVariant = 'male' | 'female';

const BODY = '#69A6E6';
const OUTLINE = '#202444';
const BLUSH = '#E6A341';
const EYE = '#FFFDF7';

function OckiBoyFace({ size }: { size: number }) {
  return <Image source={require('../../assets/images/ocki-male.png')} style={{ width: size, height: size }} resizeMode="cover" />;
}

function OckiGirlFace({ size }: { size: number }) {
  return <Image source={require('../../assets/images/ocki-female.png')} style={{ width: size, height: size }} resizeMode="cover" />;
}



export function OckiMascot({ size = 72 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160" fill="none">
      <Path
        d="M56 20H94C120 20 138 38 138 64V102C138 128 120 144 94 144H54C32 144 18 130 18 108V56C18 34 34 20 56 20Z"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <Path d="M46 144V129C46 117.402 55.402 108 67 108C78.598 108 88 117.402 88 129V144" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M83 144V127C83 113.193 94.193 102 108 102C121.807 102 133 113.193 133 127V144" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M131 116C139 123 142 133 142 145" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" />

      <Circle cx="64" cy="73" r="19" fill={EYE} stroke={OUTLINE} strokeWidth="7" />
      <Circle cx="104" cy="73" r="19" fill={EYE} stroke={OUTLINE} strokeWidth="7" />
      <Circle cx="64" cy="73" r="8.5" fill={OUTLINE} />
      <Circle cx="104" cy="73" r="8.5" fill={OUTLINE} />
      <Circle cx="59.5" cy="67.8" r="3.1" fill="#FFFFFF" />
      <Circle cx="99.5" cy="67.8" r="3.1" fill="#FFFFFF" />

      <Path d="M46 96H59" stroke={BLUSH} strokeWidth="8" strokeLinecap="round" />
      <Path d="M109 96H122" stroke={BLUSH} strokeWidth="8" strokeLinecap="round" />
    </Svg>
  );
}

export function OckiFullMascot({ size = 120 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 180 170" fill="none">
      <Path
        d="M38 93C38 50 61 20 91 20C121 20 144 50 144 93V113C144 133 129 148 109 148H73C53 148 38 133 38 113V93Z"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <Path d="M54 148V131C54 121.611 61.611 114 71 114C80.389 114 88 121.611 88 131V148" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M85 148V128C85 117.507 93.507 109 104 109C114.493 109 123 117.507 123 128V148" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M40 110C33 116 30 124 30 135" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" />
      <Path d="M142 110C149 116 152 124 152 135" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" />

      <Circle cx="74" cy="74" r="17" fill={EYE} stroke={OUTLINE} strokeWidth="7" />
      <Circle cx="109" cy="74" r="17" fill={EYE} stroke={OUTLINE} strokeWidth="7" />
      <Circle cx="74" cy="74" r="8" fill={OUTLINE} />
      <Circle cx="109" cy="74" r="8" fill={OUTLINE} />
      <Circle cx="69.8" cy="68.8" r="2.8" fill="#FFFFFF" />
      <Circle cx="104.8" cy="68.8" r="2.8" fill="#FFFFFF" />
      <Ellipse cx="55" cy="96" rx="7.5" ry="5" fill={BLUSH} />
      <Ellipse cx="127" cy="96" rx="7.5" ry="5" fill={BLUSH} />
      <Path d="M84 101C87.2 103.8 92.8 103.8 96 101" stroke={OUTLINE} strokeWidth="5" strokeLinecap="round" />
    </Svg>
  );
}

export function OckiAvatar({ size = 44, variant = 'male', withShadow = true }: Props & { variant?: UserAvatarVariant }) {
  const iconSize = Math.round(size * 1.18);

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: variant === 'male' ? '#DDEEFF' : '#F3E6FF',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        thickBorder,
        withShadow ? sketchCardShadow : null,
      ]}>
      {variant === 'male' ? <OckiBoyFace size={iconSize} /> : <OckiGirlFace size={iconSize} />}
    </View>
  );
}

