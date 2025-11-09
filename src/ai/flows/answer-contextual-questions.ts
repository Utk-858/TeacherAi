'use server';

/**
 * @fileOverview A flow that allows teachers to ask questions about a specific document from their Context Library.
 *
 * - answerContextualQuestions - A function that answers questions based on the content of a document.
 * - AnswerContextualQuestionsInput - The input type for the answerContextualQuestions function.
 * - AnswerContextualQuestionsOutput - The return type for the answerContextualQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerContextualQuestionsInputSchema = z.object({
  documentContent: z
    .string()
    .describe('The content of the document to ask questions about.'),
  question: z.string().describe('The question to ask about the document.'),
});
export type AnswerContextualQuestionsInput = z.infer<
  typeof AnswerContextualQuestionsInputSchema
>;

const AnswerContextualQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});
export type AnswerContextualQuestionsOutput = z.infer<
  typeof AnswerContextualQuestionsOutputSchema
>;

export async function answerContextualQuestions(
  input: AnswerContextualQuestionsInput
): Promise<AnswerContextualQuestionsOutput> {
  return answerContextualQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerContextualQuestionsPrompt',
  input: {schema: AnswerContextualQuestionsInputSchema},
  output: {schema: AnswerContextualQuestionsOutputSchema},
  prompt: `You are a helpful AI assistant that answers questions based on the content of a document.

  Document Content: {{{documentContent}}}

  Question: {{{question}}}

  Answer:`,
});

const answerContextualQuestionsFlow = ai.defineFlow(
  {
    name: 'answerContextualQuestionsFlow',
    inputSchema: AnswerContextualQuestionsInputSchema,
    outputSchema: AnswerContextualQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
