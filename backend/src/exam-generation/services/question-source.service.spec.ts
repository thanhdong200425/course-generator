import { PrismaService } from '../../prisma/prisma.service';
import { RetrievedChunk } from '../types/question.types';
import {
  QuestionSourceService,
  applyValidatedQuote,
  buildSourceInfo,
  parseChunkLabel,
  selectCitedChunks,
} from './question-source.service';

function chunk(
  overrides: Partial<RetrievedChunk> &
    Pick<RetrievedChunk, 'content' | 'chunkId' | 'pdfUploadId'>,
): RetrievedChunk {
  return {
    chunkIndex: 0,
    pageStart: 1,
    pageEnd: 1,
    ...overrides,
  };
}

const chunks: RetrievedChunk[] = [
  chunk({
    content: 'Alpha defines photosynthesis as light into sugar.',
    chunkId: 'pdf-1_chunk_0',
    pdfUploadId: 'pdf-1',
    chunkIndex: 0,
    pageStart: 2,
    pageEnd: 3,
  }),
  chunk({
    content: 'Beta compares mitosis and meiosis across two pages.',
    chunkId: 'pdf-1_chunk_4',
    pdfUploadId: 'pdf-1',
    chunkIndex: 4,
    pageStart: 8,
    pageEnd: 9,
  }),
  chunk({
    content: 'Gamma states that water boils at 100 degrees.',
    chunkId: 'pdf-2_chunk_1',
    pdfUploadId: 'pdf-2',
    chunkIndex: 1,
    pageStart: null,
    pageEnd: null,
  }),
];

describe('parseChunkLabel', () => {
  it.each(['C1', '[C1]', 'c1', '  [ c1 ]  '])('maps %j to chunk 1', (label) => {
    expect(parseChunkLabel(label)).toBe(1);
  });

  it('rejects unknown text', () => {
    expect(parseChunkLabel('chunk 1')).toBeNull();
    expect(parseChunkLabel('C0')).toBeNull();
  });
});

describe('selectCitedChunks', () => {
  it('maps bracket and case variants onto the sent chunks', () => {
    const refs = selectCitedChunks(['  [c2] ', 'C1'], chunks);
    expect(refs.map((ref) => ref.chunkId)).toEqual([
      'pdf-1_chunk_4',
      'pdf-1_chunk_0',
    ]);
    expect(refs[0]).toMatchObject({
      pdfUploadId: 'pdf-1',
      chunkIndex: 4,
      pageStart: 8,
      pageEnd: 9,
    });
  });

  it('drops unknown labels', () => {
    const refs = selectCitedChunks(['C9', 'nope', 'C3'], chunks);
    expect(refs.map((ref) => ref.chunkId)).toEqual(['pdf-2_chunk_1']);
  });

  it('drops duplicate labels and keeps cited order', () => {
    const refs = selectCitedChunks(['C1', '[C1]', 'c1', 'C2'], chunks);
    expect(refs.map((ref) => ref.chunkId)).toEqual([
      'pdf-1_chunk_0',
      'pdf-1_chunk_4',
    ]);
  });

  it('keeps at most two refs', () => {
    const refs = selectCitedChunks(['C1', 'C2', 'C3'], chunks);
    expect(refs.map((ref) => ref.chunkId)).toEqual([
      'pdf-1_chunk_0',
      'pdf-1_chunk_4',
    ]);
  });

  it('drops a chunk that has no chunkId', () => {
    const sent: RetrievedChunk[] = [
      chunk({
        content: 'missing id',
        chunkId: undefined,
        pdfUploadId: 'pdf-1',
      }),
      chunks[1],
    ];
    const refs = selectCitedChunks(['C1', 'C2'], sent);
    expect(refs.map((ref) => ref.chunkId)).toEqual(['pdf-1_chunk_4']);
  });

  it('drops a chunk that has no pdfUploadId', () => {
    const sent: RetrievedChunk[] = [
      chunk({
        content: 'missing upload',
        chunkId: 'pdf-1_chunk_0',
        pdfUploadId: undefined,
      }),
    ];
    expect(selectCitedChunks(['C1'], sent)).toEqual([]);
  });

  it('reads chunkIndex from the chunkId suffix when the field is missing', () => {
    const sent: RetrievedChunk[] = [
      chunk({
        content: 'indexed only in the id',
        chunkId: 'pdf-9_chunk_7',
        pdfUploadId: 'pdf-9',
        chunkIndex: undefined,
      }),
    ];
    expect(selectCitedChunks(['C1'], sent)[0]?.chunkIndex).toBe(7);
  });

  it('drops a chunk whose index cannot be read', () => {
    const sent: RetrievedChunk[] = [
      chunk({
        content: 'no index anywhere',
        chunkId: 'not-a-suffixed-id',
        pdfUploadId: 'pdf-9',
        chunkIndex: undefined,
      }),
    ];
    expect(selectCitedChunks(['C1'], sent)).toEqual([]);
  });
});

describe('quote validation', () => {
  const refs = selectCitedChunks(['C1', 'C2'], chunks).map((ref) => ({
    ...ref,
    fileName: 'book.pdf',
  }));

  it('keeps an exact quote on the matching ref', () => {
    const quoted = applyValidatedQuote(
      refs,
      'photosynthesis as light into sugar',
    );
    expect(quoted[0]?.quote).toBe('photosynthesis as light into sugar');
    expect(quoted[1]?.quote).toBeUndefined();
  });

  it('matches when only whitespace differs and stores the chunk substring', () => {
    const quoted = applyValidatedQuote(refs, 'mitosis   and\nmeiosis');
    expect(quoted[0]?.quote).toBeUndefined();
    expect(quoted[1]?.quote).toBe('mitosis and meiosis');
  });

  it('stores the chunk text, including its original line break', () => {
    const quoted = applyValidatedQuote(
      [{ ...refs[0], content: 'See mitosis\nand meiosis here' }],
      'mitosis and meiosis',
    );
    expect(quoted[0]?.quote).toBe('mitosis\nand meiosis');
  });

  it('restores markdown emphasis by slicing the quote from the chunk', () => {
    const content = 'kết quả là **A.** 69,28 **B.** 69,29';
    const quoted = applyValidatedQuote(
      [{ ...refs[0], content }],
      'kết quả là A. 69,28',
    );
    expect(quoted[0]?.quote).toBe('kết quả là **A.** 69,28');
    expect(content.includes(quoted[0]?.quote ?? '')).toBe(true);
  });

  it('drops a quote that skips intervening text', () => {
    const quoted = applyValidatedQuote(
      [
        {
          ...refs[0],
          content: 'kết quả là **A.** 60 **B.** 55 **C.** 50',
        },
      ],
      'kết quả là C. 50',
    );
    expect(quoted[0]?.quote).toBeUndefined();
  });

  it('matches Vietnamese text when only NFC and NFD differ', () => {
    const phrase = 'Đáp án hồ đúng';
    const nfd = phrase.normalize('NFD');
    const nfc = phrase.normalize('NFC');
    expect(nfd).not.toBe(nfc);
    const content = `Trước ${nfd} sau`;
    const quoted = applyValidatedQuote([{ ...refs[0], content }], nfc);
    expect(quoted[0]?.quote).toBe(nfd);
    expect(content.includes(quoted[0]?.quote ?? '')).toBe(true);
  });

  it('drops a quote that is not in any cited chunk and keeps the refs', () => {
    const quoted = applyValidatedQuote(
      refs,
      'this sentence is not in the chunk',
    );
    expect(quoted).toHaveLength(2);
    expect(quoted.every((ref) => ref.quote === undefined)).toBe(true);
    expect(quoted[0]?.chunkId).toBe('pdf-1_chunk_0');
  });

  it('drops a quote longer than 200 characters instead of truncating', () => {
    const long = `${'a'.repeat(200)} extra words that push it over`;
    const longRefs = [
      {
        ...refs[0],
        content: long,
      },
    ];
    const quoted = applyValidatedQuote(longRefs, long);
    expect(quoted[0]?.quote).toBeUndefined();
    expect(quoted[0]?.content).toBe(long);
  });

  it('keeps a quote of exactly 200 characters', () => {
    const exact = 'b'.repeat(200);
    const quoted = applyValidatedQuote(
      [{ ...refs[0], content: `prefix ${exact} suffix` }],
      exact,
    );
    expect(quoted[0]?.quote).toBe(exact);
  });

  it('is case-sensitive', () => {
    const quoted = applyValidatedQuote(refs, 'Photosynthesis');
    expect(quoted.every((ref) => ref.quote === undefined)).toBe(true);
  });
});

describe('buildSourceInfo', () => {
  it('uses an empty file name when the upload is unknown and keeps a question with no ref', () => {
    const info = buildSourceInfo({
      question: 'What is water?',
      options: ['Ice', 'Steam', 'Liquid', 'Plasma'],
      labels: ['C9'],
      quote: 'water boils',
      chunks,
      fileNames: new Map(),
    });
    expect(info.refs).toEqual([]);
    expect(info.original).toEqual({
      question: 'What is water?',
      options: ['Ice', 'Steam', 'Liquid', 'Plasma'],
    });
  });

  it('fills fileName from the lookup map', () => {
    const info = buildSourceInfo({
      question: 'Stem',
      options: ['A', 'B', 'C', 'D'],
      labels: ['C3'],
      quote: '',
      chunks,
      fileNames: new Map([['pdf-2', 'gamma.pdf']]),
    });
    expect(info.refs).toEqual([
      expect.objectContaining({
        chunkId: 'pdf-2_chunk_1',
        fileName: 'gamma.pdf',
        pageStart: null,
        pageEnd: null,
      }),
    ]);
    expect(info.refs[0]?.quote).toBeUndefined();
  });

  it('stores an empty file name when the upload row is missing', () => {
    const info = buildSourceInfo({
      question: 'Stem',
      options: ['A', 'B', 'C', 'D'],
      labels: ['C1'],
      quote: '',
      chunks,
      fileNames: new Map(),
    });
    expect(info.refs[0]?.fileName).toBe('');
  });
});

describe('QuestionSourceService.attachSourceInfo', () => {
  it('looks up file names once and keeps questions that have no valid source', async () => {
    const findMany = jest
      .fn()
      .mockResolvedValue([{ id: 'pdf-1', fileName: 'chapter.pdf' }]);
    const service = new QuestionSourceService({
      pdfUpload: { findMany },
    } as unknown as PrismaService);

    const questions = await service.attachSourceInfo(
      [
        {
          question: 'First?',
          options: ['A', 'B', 'C', 'D'],
          answer: 'A',
          correctOptions: ['A'],
          difficulty: 'easy',
          sourceChunkLabels: ['C1', 'missing'],
          sourceQuote: 'photosynthesis as light into sugar',
        },
        {
          question: 'Second?',
          options: ['A', 'B', 'C', 'D'],
          answer: 'B',
          correctOptions: ['B'],
          difficulty: 'hard',
          sourceChunkLabels: ['C1'],
          sourceQuote: 'not in the text',
        },
        {
          question: 'Third?',
          options: ['A', 'B', 'C', 'D'],
          answer: 'C',
          correctOptions: ['C'],
          difficulty: 'medium',
          sourceChunkLabels: [],
          sourceQuote: '',
        },
      ],
      chunks,
    );

    expect(findMany).toHaveBeenCalledTimes(1);
    expect(findMany).toHaveBeenCalledWith({
      where: { id: { in: ['pdf-1'] } },
      select: { id: true, fileName: true },
    });
    expect(questions).toHaveLength(3);
    expect(questions[0]?.sourceInfo.refs[0]).toMatchObject({
      fileName: 'chapter.pdf',
      quote: 'photosynthesis as light into sugar',
    });
    expect(questions[1]?.sourceInfo.refs[0]?.quote).toBeUndefined();
    expect(questions[1]?.sourceInfo.refs[0]?.fileName).toBe('chapter.pdf');
    expect(questions[2]?.sourceInfo.refs).toEqual([]);
    expect(questions[2]?.sourceInfo.original.question).toBe('Third?');
    expect(questions[0]).not.toHaveProperty('sourceChunkLabels');
  });

  it('does not query Prisma when no citation is usable', async () => {
    const findMany = jest.fn();
    const service = new QuestionSourceService({
      pdfUpload: { findMany },
    } as unknown as PrismaService);

    const questions = await service.attachSourceInfo(
      [
        {
          question: 'Orphan?',
          options: ['A', 'B', 'C', 'D'],
          answer: 'A',
          correctOptions: ['A'],
          difficulty: 'easy',
          sourceChunkLabels: ['C99'],
          sourceQuote: 'anything',
        },
      ],
      chunks,
    );

    expect(findMany).not.toHaveBeenCalled();
    expect(questions[0]?.sourceInfo.refs).toEqual([]);
  });
});
