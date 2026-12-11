export interface CreateExamDTO {
  subject: string;
  chapters: string[];
  questionCount: number;
  difficultyDistribution: {
    easy: number;
    medium: number;
    hard: number;
  };
  additionalRequirements?: string;
}

export interface UpdateExamDTO extends Partial<CreateExamDTO> {
  status?: string;
  progress?: number;
}
