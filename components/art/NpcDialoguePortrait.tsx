import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { OckiAvatar } from '@/components/art/OckiMascot';
import { getGeneratedArtSource } from '@/lib/assets/generatedArtRegistry';
import { resolveGeneratedNpcDialoguePortraitId } from '@/lib/assets/generatedArtSelectors';
import type { NpcDialogueExpression } from '@/lib/npc/dialogueScene';
import { getNpcProfile } from '@/lib/npc/npcProfiles';

type Props = {
  npcId: string;
  expression: NpcDialogueExpression;
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
};

export function NpcDialoguePortrait({
  npcId,
  expression,
  width = 148,
  height = 212,
  style,
}: Props) {
  const dialogueArtId =
    resolveGeneratedNpcDialoguePortraitId(npcId, expression) ??
    resolveGeneratedNpcDialoguePortraitId(npcId, 'default');

  if (dialogueArtId) {
    return (
      <Image
        source={getGeneratedArtSource(dialogueArtId)}
        style={[{ width, height }, style]}
        resizeMode="contain"
      />
    );
  }

  const profile = getNpcProfile(npcId);
  if (profile.generatedArtId) {
    return (
      <Image
        source={getGeneratedArtSource(profile.generatedArtId)}
        style={[{ width, height }, style]}
        resizeMode="contain"
      />
    );
  }

  return <OckiAvatar size={Math.min(width, height)} variant={profile.fallbackVariant ?? 'male'} />;
}
