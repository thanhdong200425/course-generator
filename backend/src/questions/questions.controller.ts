import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { CreateQuestionDto } from './dto/create-question.dto';
import { sourceInfoToJson } from './dto/question-source-info.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { presentForViewer } from './present-question';
import { QuestionsService } from './questions.service';

@UseGuards(JwtAuthGuard)
@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Post()
  async create(
    @Body() createQuestionDto: CreateQuestionDto,
    @Req() req: AuthRequest,
  ) {
    // Map the DTO `question` field to the Prisma `name` column.
    const { chapterId, chunkId, question, sourceInfo, ...rest } =
      createQuestionDto;
    const created = await this.questionsService.create({
      ...rest,
      name: question,
      chapter: { connect: { id: chapterId } },
      ...(chunkId ? { chunk: { connect: { id: chunkId } } } : {}),
      ...(sourceInfo ? { sourceInfo: sourceInfoToJson(sourceInfo) } : {}),
    });
    return presentForViewer(created, req.user.role);
  }

  @Get()
  async findAll(
    @Req() req: AuthRequest,
    @Query('chapterId') chapterId?: string,
  ) {
    const questions = chapterId
      ? await this.questionsService.findByChapter(chapterId)
      : await this.questionsService.findAll();
    return presentForViewer(questions, req.user.role);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: AuthRequest) {
    return presentForViewer(
      await this.questionsService.findOne(id),
      req.user.role,
    );
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateQuestionDto: UpdateQuestionDto,
    @Req() req: AuthRequest,
  ) {
    const { chapterId, chunkId, question, ...rest } = updateQuestionDto;
    const updated = await this.questionsService.update(id, {
      ...rest,
      ...(question !== undefined ? { name: question } : {}),
      ...(chapterId ? { chapter: { connect: { id: chapterId } } } : {}),
      ...(chunkId ? { chunk: { connect: { id: chunkId } } } : {}),
    });
    return presentForViewer(updated, req.user.role);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.questionsService.remove(id);
  }
}
