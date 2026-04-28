import type { GeneratedArtId } from '@/lib/assets/generatedArtRegistry';
import { GENERATED_NPC_PROFILES } from '@/lib/npc/generatedNpcProfiles';

export type NpcProfile = {
  id: string;
  displayName: string;
  role?: string | null;
  region?: string | null;
  generatedArtId?: GeneratedArtId;
  fallbackVariant?: 'male' | 'female';
};

const BUILTIN_NPC_PROFILES: Record<string, NpcProfile> = {
  npc_ocki: {
    id: 'npc_ocki',
    displayName: '奥奇',
    role: 'guide',
    region: 'town',
    fallbackVariant: 'male',
  },
  npc_octi: {
    id: 'npc_octi',
    displayName: '奥奇',
    role: 'guide',
    region: 'town',
    fallbackVariant: 'male',
  },
  npc_mayor: {
    id: 'npc_mayor',
    displayName: 'Mayor',
    role: 'mayor',
    region: 'town',
    fallbackVariant: 'female',
  },
  npc_shell: {
    id: 'npc_shell',
    displayName: 'Shell',
    role: 'researcher',
    region: 'beach',
    fallbackVariant: 'male',
  },
  npc_yaya: {
    id: 'npc_yaya',
    displayName: '丫丫',
    role: 'town_resident',
    region: 'town',
    fallbackVariant: 'female',
  },
  npc_ahe: {
    id: 'npc_ahe',
    displayName: '阿禾',
    role: 'farm_keeper',
    region: 'farm',
    fallbackVariant: 'male',
  },
  npc_guoguo: {
    id: 'npc_guoguo',
    displayName: '果果',
    role: 'forest_scout',
    region: 'forest',
    fallbackVariant: 'female',
  },
  npc_milo: {
    id: 'npc_milo',
    displayName: '米洛',
    role: 'region_broadcaster',
    region: 'town',
    fallbackVariant: 'male',
  },
  npc_tuantuan: {
    id: 'npc_tuantuan',
    displayName: '团团',
    role: 'comfort_companion',
    region: 'town',
    fallbackVariant: 'female',
  },
  npc_maimai: {
    id: 'npc_maimai',
    displayName: '麦麦',
    role: 'record_keeper',
    region: 'farm',
    fallbackVariant: 'female',
  },
  npc_mumu: {
    id: 'npc_mumu',
    displayName: '木木',
    role: 'boundary_keeper',
    region: 'forest',
    fallbackVariant: 'male',
  },
};

type GeneratedNpcProfileRecord = Record<
  string,
  {
    displayName: string;
    role?: string | null;
    region?: string | null;
    generatedArtId: GeneratedArtId;
  }
>;

const GENERATED = GENERATED_NPC_PROFILES as GeneratedNpcProfileRecord;

export function getNpcProfile(npcId: string): NpcProfile {
  const generated = GENERATED[npcId];
  if (generated) {
    return {
      id: npcId,
      displayName: generated.displayName,
      role: generated.role ?? null,
      region: generated.region ?? null,
      generatedArtId: generated.generatedArtId,
    };
  }

  return (
    BUILTIN_NPC_PROFILES[npcId] ?? {
      id: npcId,
      displayName: npcId,
      fallbackVariant: 'male',
    }
  );
}

export function listKnownNpcProfiles(): NpcProfile[] {
  const builtins = Object.values(BUILTIN_NPC_PROFILES);
  const generated = Object.entries(GENERATED).map(([id, value]) => ({
    id,
    displayName: value.displayName,
    role: value.role ?? null,
    region: value.region ?? null,
    generatedArtId: value.generatedArtId,
  }));
  return [...builtins, ...generated];
}
