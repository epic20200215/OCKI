import { describe, expect, it } from 'vitest';

import { getTaskById } from '@/lib/data/tasks/registry';
import { getTaskPackById, TASK_PACKS } from '@/lib/tasks/taskPacks';

describe('taskPacks', () => {
  it('finds pack metadata by id', () => {
    expect(getTaskPackById('tech')?.id).toBe('tech');
    expect(getTaskPackById('missing')).toBeUndefined();
  });

  it('references only existing tasks', () => {
    for (const pack of TASK_PACKS) {
      for (const taskId of pack.taskIds) {
        expect(getTaskById(taskId), `${pack.id} -> ${taskId}`).toBeTruthy();
      }
    }
  });
});
