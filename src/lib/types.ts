export type Student = {
  id: number;
  name: string;
  class: string;
  overallScore: number;
  performanceSummary: string;
};

export type ExamReport = {
  id: number;
  examName: string;
  subject: string;
  date: string;
  score: number;
  classAverage: number;
};

export type SubjectPerformance = {
  subject: string;
  score: number;
};

export type StudentProfile = {
  student: Student;
  examHistory: ExamReport[];
  subjectPerformance: SubjectPerformance[];
};

export type ContextDocument = {
  id: number;
  title: string;
  type: 'PDF' | 'DOCX' | 'TXT';
  uploadedAt: string;
  url: string;
};

export type ChatMessage = {
  id: number;
  role: 'user' | 'assistant';
  content: string;
};

export type ChatSession = {
  id: number;
  name: string;
  messages: ChatMessage[];
};
