/**
 * Prisma `omit` for question reads that a student (or an unauthenticated
 * caller) can reach. Teacher responses keep `sourceInfo`.
 */
export const STUDENT_QUESTION_OMIT = { sourceInfo: true } as const;

const TEACHER_ROLE = 'TEACHER';

function isUnknownArray(value: object): value is readonly unknown[] {
  return Array.isArray(value);
}

function isPlainRecord(value: object): value is Record<string, unknown> {
  if (value instanceof Date) return false;
  // lib types Object.getPrototypeOf as `any`; the assertion lands on `unknown`.
  const prototype: unknown = Object.getPrototypeOf(value) as unknown;
  return prototype === Object.prototype || prototype === null;
}

function copyWithoutSourceInfo(value: object): Record<string, unknown> {
  const record: Record<string, unknown> = {};
  Object.assign(record, value);
  const copy: Record<string, unknown> = {};
  for (const key of Object.keys(record)) {
    if (key === 'sourceInfo') continue;
    copy[key] = omitSourceInfo(record[key]);
  }
  return copy;
}

function omitSourceInfo(value: unknown): unknown {
  if (typeof value !== 'object' || value === null) return value;
  if (value instanceof Date) return value;
  if (isUnknownArray(value)) {
    return value.map((item) => omitSourceInfo(item));
  }

  const carriesSource = Object.hasOwn(value, 'sourceInfo');
  // Leave class instances such as Decimal alone unless they actually hold sourceInfo.
  if (!isPlainRecord(value) && !carriesSource) return value;
  return copyWithoutSourceInfo(value);
}

/**
 * Teachers receive question rows unchanged. Every other viewer, including
 * students and unauthenticated callers, receives the same payload with
 * `sourceInfo` removed at every level.
 */
export function presentForViewer<T>(
  value: T,
  role: string | null | undefined,
): T {
  if (role === TEACHER_ROLE) return value;
  return omitSourceInfo(value) as T;
}

/** Fields a student sees when an exam session starts. Source data is not copied. */
export function toStudentStartQuestion(item: {
  orderIndex: number;
  question: {
    id: string;
    name: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    sourceInfo?: unknown;
  };
}): {
  questionId: string;
  text: string;
  options: string[];
  order: number;
} {
  return {
    questionId: item.question.id,
    text: item.question.name,
    options: [
      item.question.optionA,
      item.question.optionB,
      item.question.optionC,
      item.question.optionD,
    ],
    order: item.orderIndex,
  };
}
