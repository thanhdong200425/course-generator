import {
  STUDENT_QUESTION_OMIT,
  presentForViewer,
  toStudentStartQuestion,
} from './present-question';

describe('presentForViewer', () => {
  const createdAt = new Date('2026-12-17T02:00:00.000Z');
  const exam = {
    id: 'exam-1',
    title: 'Chapter 1',
    createdAt,
    examItems: [
      {
        orderIndex: 1,
        question: {
          id: 'q-1',
          name: 'Stem',
          optionA: 'A',
          sourceInfo: {
            refs: [{ chunkId: 'pdf_chunk_0', content: 'secret chunk' }],
            original: { question: 'Stem', options: ['A'] },
          },
        },
      },
    ],
  };

  it('removes sourceInfo for a student, including nested question rows', () => {
    const presented = presentForViewer(exam, 'STUDENT');

    expect(presented.examItems[0]?.question).not.toHaveProperty('sourceInfo');
    expect(presented.examItems[0]?.question.name).toBe('Stem');
    expect(presented.createdAt).toBe(createdAt);
    expect(JSON.stringify(presented)).not.toContain('secret chunk');
  });

  it('removes sourceInfo when the caller is unauthenticated', () => {
    const presented = presentForViewer(exam, undefined);
    expect(presented.examItems[0]?.question).not.toHaveProperty('sourceInfo');
  });

  it('keeps sourceInfo for a teacher', () => {
    const presented = presentForViewer(exam, 'TEACHER');
    expect(presented).toBe(exam);
    expect(presented.examItems[0]?.question.sourceInfo.refs[0]?.chunkId).toBe(
      'pdf_chunk_0',
    );
  });

  it('removes sourceInfo from a class instance a student could receive', () => {
    class QuestionRow {
      id = 'q-2';
      createdAt = createdAt;
      sourceInfo = { refs: [{ content: 'hidden' }] };
    }
    const presented = presentForViewer(new QuestionRow(), 'STUDENT');
    expect(presented).not.toHaveProperty('sourceInfo');
    expect(presented.id).toBe('q-2');
    expect(presented.createdAt).toBe(createdAt);
  });

  it('declares the Prisma omit used by student question reads', () => {
    expect(STUDENT_QUESTION_OMIT).toEqual({ sourceInfo: true });
  });
});

describe('toStudentStartQuestion', () => {
  it('does not copy sourceInfo or the correct answer', () => {
    const view = toStudentStartQuestion({
      orderIndex: 2,
      question: {
        id: 'q-9',
        name: 'What is 2+2?',
        optionA: '3',
        optionB: '4',
        optionC: '5',
        optionD: '6',
        sourceInfo: {
          refs: [],
          original: { question: 'What is 2+2?', options: [] },
        },
      },
    });

    expect(view).toEqual({
      questionId: 'q-9',
      text: 'What is 2+2?',
      options: ['3', '4', '5', '6'],
      order: 2,
    });
    expect(view).not.toHaveProperty('sourceInfo');
    expect(view).not.toHaveProperty('correctAnswer');
  });
});
