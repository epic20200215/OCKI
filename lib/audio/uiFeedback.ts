import { playUiEvent } from '@/lib/audio/uiEvents';

/** Tactile + short UI tap SFX (bundled WAV, see `assets/sounds/`). */
export async function playUiTap(): Promise<void> {
  await playUiEvent('tap');
}
