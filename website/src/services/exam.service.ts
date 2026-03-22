import { storage } from '../utils/storage.utils';
import type { 
  Exam, 
  CreateExamDTO, 
  Question 
} from '../types';

const EXAMS_KEY = 'graduation_exams';

const MOCK_QUESTIONS: Question[] = [
  {
    id: '1',
    stem: 'What is the primary factor affecting the rate of a chemical reaction involving a catalyst?',
    choices: ['Temperature', 'Concentration of reactants', 'Surface area', 'Presence of catalyst'],
    answer: 'Presence of catalyst',
    explanation: 'A catalyst lowers the activation energy, allowing the reaction to proceed faster.',
    difficulty_score: 0.4,
    bloom_level: 2
  },
  {
    id: '2',
    stem: 'Which of the following best describes the Second Law of Thermodynamics?',
    choices: [
      'Energy cannot be created or destroyed',
      'The entropy of an isolated system always increases',
      'Absolute zero cannot be reached',
      'For every action there is an equal and opposite reaction'
    ],
    answer: 'The entropy of an isolated system always increases',
    explanation: 'The second law states that the total entropy can never decrease over time for an isolated system.',
    difficulty_score: 0.7,
    bloom_level: 3
  }
];

export const examService = {
  createExam: async (dto: CreateExamDTO): Promise<Exam> => {
    // Real API: const response = await axiosInstance.post<ApiResponse<Exam>>(API_ENDPOINTS.EXAMS.BASE, dto);
    // return response.data;

    const exams = storage.get<Exam[]>(EXAMS_KEY) || [];
    const newExam: Exam = {
      id: Math.random().toString(36).substring(2, 9),
      title: `${dto.subject} - ${dto.chapters.join(', ')}`,
      status: 'generating',
      createdAt: new Date().toISOString(),
      progress: 0,
      ...dto
    } as any; // Cast as any to avoid strict type checks on mock data
    
    exams.push(newExam);
    storage.set(EXAMS_KEY, exams);
    return newExam;
  },
  
  getExamStatus: async (id: string): Promise<Exam> => {
    // Real API: const response = await axiosInstance.get<ApiResponse<Exam>>(API_ENDPOINTS.EXAMS.BY_ID(id));
    // return response.data;

    const exams = storage.get<Exam[]>(EXAMS_KEY) || [];
    const exam = exams.find(e => e.id === id);
    if (!exam) throw new Error('Exam not found');
    
    if (exam.status === 'generating') {
      const currentProgress = exam.progress || 0;
      if (currentProgress >= 100) {
        exam.status = 'ready';
        exam.questions = MOCK_QUESTIONS;
      } else {
        exam.progress = currentProgress + 20;
      }
      
      const index = exams.findIndex(e => e.id === id);
      exams[index] = exam;
      storage.set(EXAMS_KEY, exams);
    }
    
    return exam;
  },
  
  getExams: async (): Promise<Exam[]> => {
    // Real API: const response = await axiosInstance.get<ApiResponse<Exam[]>>(API_ENDPOINTS.EXAMS.BASE);
    // return response.data;
    return storage.get<Exam[]>(EXAMS_KEY) || [];
  },
  
  deleteExam: async (id: string): Promise<void> => {
    // Real API: await axiosInstance.delete(API_ENDPOINTS.EXAMS.BY_ID(id));
    const exams = storage.get<Exam[]>(EXAMS_KEY) || [];
    const filtered = exams.filter(e => e.id !== id);
    storage.set(EXAMS_KEY, filtered);
  }
};
