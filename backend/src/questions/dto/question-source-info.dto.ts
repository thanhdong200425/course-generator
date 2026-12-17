import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Prisma } from '@prisma/client';

export class QuestionSourceRefDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  chunkId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  pdfUploadId!: string;

  @IsString()
  @MaxLength(500)
  fileName!: string;

  @IsInt()
  @Min(0)
  chunkIndex!: number;

  @IsOptional()
  @IsInt()
  pageStart?: number | null;

  @IsOptional()
  @IsInt()
  pageEnd?: number | null;

  @IsString()
  @MaxLength(5000)
  content!: string;

  // Chunk slice, so restored markdown can make it longer than the 200-character comparison form.
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  quote?: string;
}

export class QuestionSourceOriginalDto {
  @IsString()
  @MaxLength(5000)
  question!: string;

  @IsArray()
  @ArrayMaxSize(4)
  @IsString({ each: true })
  @MaxLength(2000, { each: true })
  options!: string[];
}

export class QuestionSourceInfoDto {
  @IsArray()
  @ArrayMaxSize(2)
  @ValidateNested({ each: true })
  @Type(() => QuestionSourceRefDto)
  refs!: QuestionSourceRefDto[];

  @ValidateNested()
  @Type(() => QuestionSourceOriginalDto)
  original!: QuestionSourceOriginalDto;
}

export function sourceInfoToJson(
  sourceInfo: QuestionSourceInfoDto,
): Prisma.InputJsonValue {
  return {
    refs: sourceInfo.refs.map((ref) => ({
      chunkId: ref.chunkId,
      pdfUploadId: ref.pdfUploadId,
      fileName: ref.fileName,
      chunkIndex: ref.chunkIndex,
      pageStart: ref.pageStart ?? null,
      pageEnd: ref.pageEnd ?? null,
      content: ref.content,
      ...(ref.quote ? { quote: ref.quote } : {}),
    })),
    original: {
      question: sourceInfo.original.question,
      options: [...sourceInfo.original.options],
    },
  };
}
