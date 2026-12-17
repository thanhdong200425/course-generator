import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { presentForViewer } from '../questions/present-question';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { ExamsService } from './exams.service';
import { SaveCompleteExamDto } from './dto/save-complete-exam.dto';

@UseGuards(JwtAuthGuard)
@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Post()
  async create(@Body() createExamDto: CreateExamDto) {
    const { subjectId, chapterId, ...rest } = createExamDto;
    return this.examsService.create({
      ...rest,
      ...(subjectId ? { subject: { connect: { id: subjectId } } } : {}),
      ...(chapterId ? { chapter: { connect: { id: chapterId } } } : {}),
    });
  }

  @Post('generate')
  async saveComplete(
    @Body() saveCompleteExamDto: SaveCompleteExamDto,
    @Req() req: AuthRequest,
  ) {
    return presentForViewer(
      await this.examsService.createComplete(saveCompleteExamDto),
      req.user.role,
    );
  }

  @Get()
  async findAll() {
    return this.examsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: AuthRequest) {
    return presentForViewer(await this.examsService.findOne(id), req.user.role);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateExamDto: UpdateExamDto) {
    return this.examsService.update(id, updateExamDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.examsService.remove(id);
  }
}
