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
import { presentForViewer } from '../questions/present-question';
import { CreateExamQuestionDto } from './dto/create-exam-question.dto';
import { ReorderExamQuestionsDto } from './dto/reorder-exam-questions.dto';
import { ExamItemsService } from './exam-questions.service';

@UseGuards(JwtAuthGuard)
@Controller('exam-questions')
export class ExamQuestionsController {
  constructor(private readonly examQuestionsService: ExamItemsService) {}

  @Post()
  async create(@Body() createExamQuestionDto: CreateExamQuestionDto) {
    const { examId, questionId, orderIndex } = createExamQuestionDto;
    return this.examQuestionsService.create({
      orderIndex,
      exam: { connect: { id: examId } },
      question: { connect: { id: questionId } },
    });
  }

  @Get()
  async findByExam(@Query('examId') examId: string, @Req() req: AuthRequest) {
    return presentForViewer(
      await this.examQuestionsService.findByExam(examId),
      req.user.role,
    );
  }

  @Patch('reorder')
  async reorder(
    @Body() reorderDto: ReorderExamQuestionsDto,
    @Req() req: AuthRequest,
  ) {
    const { examId, orderedItemIds } = reorderDto;
    return presentForViewer(
      await this.examQuestionsService.reorder(examId, orderedItemIds),
      req.user.role,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.examQuestionsService.remove(id);
  }

  @Delete('exam/:examId')
  async removeByExam(@Param('examId') examId: string) {
    return this.examQuestionsService.removeByExam(examId);
  }
}
