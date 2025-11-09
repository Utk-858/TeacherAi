'use server';

/**
 * @fileOverview Evaluates a student's exam by comparing it to a teacher's answer key.
 *
 * - evaluateStudentExam - A function that handles the evaluation process.
 * - EvaluateStudentExamInput - The input type for the evaluateStudentExam function.
 * - EvaluateStudentExamOutput - The return type for the evaluateStudentExam function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateStudentExamInputSchema = z.object({
  studentExamDataUri: z
    .string()
    .describe(
      "A scanned, handwritten student exam as a data URI (can be an image or PDF) that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  answerKeyDataUri: z
    .string()
    .describe(
      "The corresponding Teacher's Answer Key as a data URI (can be an image or PDF) that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EvaluateStudentExamInput = z.infer<typeof EvaluateStudentExamInputSchema>;

const EvaluateStudentExamOutputSchema = z.object({
  suggestedScore: z.number().describe('The suggested score for the student exam.'),
  reasoning: z.string().describe('The reasoning behind the suggested score.'),
  transcribedStudentAnswers: z.string().describe('The transcribed student answers.'),
});
export type EvaluateStudentExamOutput = z.infer<typeof EvaluateStudentExamOutputSchema>;

export async function evaluateStudentExam(input: EvaluateStudentExamInput): Promise<EvaluateStudentExamOutput> {
  return evaluateStudentExamFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateStudentExamPrompt',
  input: {schema: EvaluateStudentExamInputSchema},
  output: {schema: EvaluateStudentExamOutputSchema},
  prompt: `You are an AI assistant specialized in evaluating student exams based on a provided answer key.\n\n  Transcribe the student's answers from the provided student exam document (image or PDF). Then, compare the transcribed answers to the answer key document (image or PDF) and provide a suggested score and reasoning.\n\n  Student Exam: {{media url=studentExamDataUri}}\n  Answer Key: {{media url=answerKeyDataUri}}\n\n  Ensure that the suggested score and reasoning are consistent with the student's answers and the answer key.\n\n  Output the transcribedStudentAnswers, suggestedScore, and reasoning fields in JSON format.`,
});

const evaluateStudentExamFlow = ai.defineFlow(
  {
    name: 'evaluateStudentExamFlow',
    inputSchema: EvaluateStudentExamInputSchema,
    outputSchema: EvaluateStudentExamOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
