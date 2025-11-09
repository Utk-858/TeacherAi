import { config } from 'dotenv';
config();

import '@/ai/flows/answer-contextual-questions.ts';
import '@/ai/flows/summarize-student-performance.ts';
import '@/ai/flows/evaluate-student-exam.ts';
import '@/ai/flows/generate-exam-from-context.ts';
