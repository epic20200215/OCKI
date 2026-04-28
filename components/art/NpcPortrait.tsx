import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { OckiAvatar } from '@/components/art/OckiMascot';
import { getGeneratedArtSource } from '@/lib/assets/generatedArtRegistry';
import { getNpcProfile } from '@/lib/npc/npcProfiles';

type Props = {
  npcId: string;
  size?: number;
  style?: StyleProp<ImageStyle>;
};

export function NpcPortrait({ npcId, size = 48, style }: Props) {
  const profile = getNpcProfile(npcId);

  if (profile.generatedArtId) {
    return (
      <Image
        source={getGeneratedArtSource(profile.generatedArtId)}
        style={[{ width: size, height: size }, style]}
        resizeMode="contain"
      />
    );
  }

  return <OckiAvatar size={size} variant={profile.fallbackVariant ?? 'male'} />;
}
