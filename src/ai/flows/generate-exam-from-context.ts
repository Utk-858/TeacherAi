'use server';

/**
 * @fileOverview Exam generation flow that takes a PDF document and exam structure as input
 * and generates a draft exam with questions and model answers.
 *
 * - generateExamFromContext - A function that handles the exam generation process.
 * - GenerateExamInput - The input type for the generateExamFromContext function.
 * - GenerateExamOutput - The return type for the generateExamFromContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExamInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A PDF document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  examStructure: z.string().describe('The structure of the exam including the number of questions and question types.'),
});
export type GenerateExamInput = z.infer<typeof GenerateExamInputSchema>;

const QuestionSchema = z.object({
  id: z.number(),
  question: z.string(),
  options: z.array(z.string()).optional(),
  type: z.enum(['MCQ', 'Short Answer', 'Long Answer']),
  marks: z.number().optional(),
});

const ExamSchema = z.object({
    title: z.string(),
    class: z.string(),
    subject: z.string(),
    difficulty: z.string(),
    totalMarks: z.number().optional(),
    instructions: z.string(),
    questions: z.array(QuestionSchema)
});

const AnswerSchema = z.object({
    id: z.number(),
    question: z.string(),
    answer: z.string(),
    explanation: z.string().optional()
});

const AnswerKeySchema = z.object({
    title: z.string(),
    answers: z.array(AnswerSchema)
});


const GenerateExamOutputSchema = z.object({
  studentExam: ExamSchema.describe('The generated exam for students as a JSON object.'),
  answerKey: AnswerKeySchema.describe('The generated answer key for teachers as a JSON object.'),
});
export type GenerateExamOutput = z.infer<typeof GenerateExamOutputSchema>;

export async function generateExamFromContext(input: GenerateExamInput): Promise<GenerateExamOutput> {
  return generateExamFromContextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateExamFromContextPrompt',
  input: {schema: GenerateExamInputSchema},
  output: {schema: GenerateExamOutputSchema},
  prompt: `You are an expert teacher specializing in generating exams based on provided documents and exam structures.

You will use the provided document to generate an exam according to the specified exam structure. The exam should include questions and a corresponding answer key.

Document: {{media url=documentDataUri}}
Exam Structure: {{{examStructure}}}

Generate a student exam and a corresponding answer key. The answer key should provide detailed answers and explanations for each question.
If the exam structure specifies 'Total Marks', you MUST distribute these marks appropriately among the questions and include the value in the 'marks' field for each question and the 'totalMarks' field in the exam object.

Ensure that the exam is well-structured, clear, and appropriate for the target audience. The questions should accurately assess the knowledge and understanding of the material covered in the document.

You MUST output valid JSON objects for the studentExam and answerKey fields.`,
});

const generateExamFromContextFlow = ai.defineFlow(
  {
    name: 'generateExamFromContextFlow',
    inputSchema: GenerateExamInputSchema,
    outputSchema: GenerateExamOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
