import type { TaskOption } from '@/lib/course/types';

export type QualityTier = 'poor' | 'normal' | 'excellent';

export type QualityCheckResult = {
  tier: QualityTier;
  label: '较差' | '普通' | '优秀';
  qualityWeight: number;
  errorCount: number;
};

export function resolveSelectedOptionIds(input: unknown): string[] {
  if (!input || typeof input !== 'object') return [];
  const record = input as Record<string, unknown>;
  if (Array.isArray(record.choiceIds)) {
    return record.choiceIds.filter((item): item is string => typeof item === 'string');
  }
  if (typeof record.choiceId === 'string') {
    return [record.choiceId];
  }
  return [];
}

export function countSelectionErrors(options: TaskOption[], selectedIds: string[]): number {
  const correctIds = new Set(options.filter((option) => option.is_correct).map((option) => option.id));
  const selectedSet = new Set(selectedIds);

  let errors = 0;
  for (const id of selectedSet) {
    if (!correctIds.has(id)) {
      errors += 1;
    }
  }
  for (const id of correctIds) {
    if (!selectedSet.has(id)) {
      errors += 1;
    }
  }
  return errors;
}

export function buildReworkHint(options: TaskOption[], selectedIds: string[]): string | null {
  const selectedSet = new Set(selectedIds);
  const wrongPick = options.find((option) => selectedSet.has(option.id) && !option.is_correct);
  if (wrongPick) {
    return (
      wrongPick.explanation ??
      `「${wrongPick.label}」更像旧记录或干扰项，这一条应该先清掉，不该留在训练数据里。`
    );
  }
  const missedCorrect = options.find((option) => !selectedSet.has(option.id) && option.is_correct);
  if (missedCorrect) {
    return (
      missedCorrect.explanation ??
      `「${missedCorrect.label}」其实是需要保留的重要样本，先把它留下来，后面的 AI 才能学对。`
    );
  }
  return null;
}

export function resolveQualityCheck(errorCount: number): QualityCheckResult {
  if (errorCount <= 0) {
    return {
      tier: 'excellent',
      label: '优秀',
      qualityWeight: 1.6,
      errorCount,
    };
  }
  if (errorCount <= 2) {
    return {
      tier: 'normal',
      label: '普通',
      qualityWeight: 1.0,
      errorCount,
    };
  }
  return {
    tier: 'poor',
    label: '较差',
    qualityWeight: 0.7,
    errorCount,
  };
}
