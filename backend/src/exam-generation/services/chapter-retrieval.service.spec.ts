import { mapUploadChunkPayload } from './chapter-retrieval.service';

describe('mapUploadChunkPayload', () => {
  it('copies page fields and chunkIndex from the payload', () => {
    const chunk = mapUploadChunkPayload(
      {
        content: 'page text',
        chunkId: 'pdf-1_chunk_2',
        pdfUploadId: 'pdf-1',
        chunkIndex: 2,
        pageStart: 4,
        pageEnd: 5,
        subject: 'bio',
        chapter: 1,
      },
      0.8,
    );

    expect(chunk).toEqual({
      content: 'page text',
      subject: 'bio',
      chapter: 1,
      chunkId: 'pdf-1_chunk_2',
      pdfUploadId: 'pdf-1',
      chunkIndex: 2,
      pageStart: 4,
      pageEnd: 5,
      score: 0.8,
    });
  });

  it('parses chunkIndex from chunkId and uses null pages when they are missing', () => {
    const chunk = mapUploadChunkPayload({
      content: 'old point',
      chunkId: 'pdf-1_chunk_11',
      pdfUploadId: 'pdf-1',
    });

    expect(chunk).toMatchObject({
      chunkIndex: 11,
      pageStart: null,
      pageEnd: null,
      pdfUploadId: 'pdf-1',
    });
  });

  it('leaves chunkIndex unset when neither the payload nor the id has it', () => {
    const chunk = mapUploadChunkPayload({
      content: 'ancient point',
      pdfUploadId: 'pdf-1',
    });

    expect(chunk?.chunkIndex).toBeUndefined();
    expect(chunk?.chunkId).toBeUndefined();
    expect(chunk?.pageStart).toBeNull();
    expect(chunk?.pageEnd).toBeNull();
  });

  it('skips empty content', () => {
    expect(mapUploadChunkPayload({ content: '   ', chunkId: 'x' })).toBeNull();
  });
});
