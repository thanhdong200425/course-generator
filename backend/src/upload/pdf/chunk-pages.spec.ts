import { chunkPages, pagesFromExtractResult } from './chunk-pages';

describe('chunkPages', () => {
  it('keeps one chunk on a single page and collapses blank lines', () => {
    const chunks = chunkPages([{ page: 2, text: 'Hello\n\n\n\nworld  ' }]);

    expect(chunks).toEqual([
      {
        content: 'Hello\n\nworld',
        chunkIndex: 0,
        pageStart: 2,
        pageEnd: 2,
      },
    ]);
  });

  it('marks a chunk that spans two pages', () => {
    // 800 chars ends on a step boundary, so the next window starts on the
    // separator and belongs to the following page. The joined text is 1602
    // characters, so the last step (1600) keeps the final two characters.
    const chunks = chunkPages([
      { page: 4, text: 'A'.repeat(800) },
      { page: 5, text: 'B'.repeat(800) },
    ]);

    expect(chunks).toEqual([
      {
        content: `${'A'.repeat(800)}\n\n${'B'.repeat(198)}`,
        chunkIndex: 0,
        pageStart: 4,
        pageEnd: 5,
      },
      {
        content: 'B'.repeat(800),
        chunkIndex: 1,
        pageStart: 5,
        pageEnd: 5,
      },
      {
        content: 'BB',
        chunkIndex: 2,
        pageStart: 5,
        pageEnd: 5,
      },
    ]);
  });

  it('skips an empty page instead of assigning its number', () => {
    const chunks = chunkPages([
      { page: 3, text: 'hello' },
      { page: 7, text: ' \n\n\n ' },
      { page: 8, text: 'world' },
    ]);

    expect(chunks).toEqual([
      {
        content: 'hello\n\nworld',
        chunkIndex: 0,
        pageStart: 3,
        pageEnd: 8,
      },
    ]);
  });

  it('keeps selected physical page numbers such as 3, 7 and 8', () => {
    const chunks = chunkPages(
      pagesFromExtractResult({
        text: 'ignored when pages is present',
        pages: [
          { page: 3, text: 'a'.repeat(1000) },
          { page: 7, text: 'b'.repeat(1000) },
          { page: 8, text: 'c'.repeat(1000) },
        ],
      }),
    );

    expect(
      chunks.map((chunk) => [chunk.chunkIndex, chunk.pageStart, chunk.pageEnd]),
    ).toEqual([
      [0, 3, 3],
      [1, 3, 7],
      [2, 7, 8],
      [3, 8, 8],
    ]);
    expect(chunks[0].content).toBe('a'.repeat(1000));
    expect(
      chunks.some((chunk) => chunk.pageStart === 1 || chunk.pageEnd === 2),
    ).toBe(false);
  });

  it('treats a missing pages array as one segment with a null page', () => {
    const chunks = chunkPages(
      pagesFromExtractResult({ text: '  orphan\n\n\ntext  ' }),
    );

    expect(chunks).toEqual([
      {
        content: 'orphan\n\ntext',
        chunkIndex: 0,
        pageStart: null,
        pageEnd: null,
      },
    ]);
  });
});
