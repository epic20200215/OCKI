import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';

import schema from '@/assets/schemas/task-definition.schema.json';
import { TASK_BY_ID } from '@/lib/data/tasks/registry';

describe('task JSON Schema (AJV)', () => {
  it('validates every bundled task definition', () => {
    const ajv = new Ajv({ allErrors: true, strict: false });
    const validate = ajv.compile(schema as object);
    for (const [id, task] of Object.entries(TASK_BY_ID)) {
      const ok = validate(task);
      expect(ok, `${id}: ${ajv.errorsText(validate.errors)}`).toBe(true);
    }
  });
});
