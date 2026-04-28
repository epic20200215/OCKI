import { describe, expect, it } from 'vitest';

import { buildNpcFollowupReply } from '@/lib/npc/threadReplyTemplates';

describe('thread reply templates', () => {
  it('prefers task-specific replies when task context exists', () => {
    const reply = buildNpcFollowupReply({
      npcId: 'npc_ahe',
      relatedTaskId: 'task_main_orchard_ai_doctor',
      userReply: '谢谢提醒',
    });

    expect(reply).toContain('误判原因');
  });

  it('falls back to npc-specific replies when task context is missing', () => {
    const reply = buildNpcFollowupReply({
      npcId: 'npc_guoguo',
      userReply: '我会继续帮忙',
    });

    expect(reply).toContain('补采样');
  });
});
