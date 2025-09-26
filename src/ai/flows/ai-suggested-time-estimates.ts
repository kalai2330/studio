'use server';

/**
 * @fileOverview AI-powered time estimation for tasks.
 *
 * This file contains a Genkit flow that takes a task description as input and
 * returns an AI-suggested time estimate.
 *
 * @fileOverview This module defines an AI flow for estimating the time required to complete a given task.
 * @module ai-suggested-time-estimates
 *
 * @exports {
 *   estimateTaskTime,
 *   EstimateTaskTimeInput,
 *   EstimateTaskTimeOutput
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * Input schema for the time estimation flow.
 */
const EstimateTaskTimeInputSchema = z.object({
  taskDescription: z
    .string()
    .describe('A detailed description of the task to be estimated.'),
});

/**
 * Type definition for the input to the time estimation flow.
 */
export type EstimateTaskTimeInput = z.infer<typeof EstimateTaskTimeInputSchema>;

/**
 * Output schema for the time estimation flow.
 */
const EstimateTaskTimeOutputSchema = z.object({
  timeEstimate: z
    .string()
    .describe(
      'An estimated time in hours or minutes required to complete the task. For example: 2 hours, 30 minutes, 1 hour 15 minutes'
    ),
  reasoning: z
    .string()
    .describe(
      'A brief explanation of why the AI provided the given time estimate.'
    ),
});

/**
 * Type definition for the output of the time estimation flow.
 */
export type EstimateTaskTimeOutput = z.infer<
  typeof EstimateTaskTimeOutputSchema
>;

/**
 * Estimates the time required to complete a given task using an AI model.
 * @param input - The input object containing the task description.
 * @returns A promise that resolves to an object containing the estimated time and reasoning.
 */
export async function estimateTaskTime(
  input: EstimateTaskTimeInput
): Promise<EstimateTaskTimeOutput> {
  return estimateTaskTimeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateTaskTimePrompt',
  input: {schema: EstimateTaskTimeInputSchema},
  output: {schema: EstimateTaskTimeOutputSchema},
  prompt: `You are a time management expert. You are excellent at estimating how long tasks will take to complete.

  Based on the task description, provide a time estimate and a brief explanation of your reasoning.  The time estimate should be in hours or minutes, whichever is most appropriate.  Be as accurate as possible.

  Task Description: {{{taskDescription}}}

  Respond in this format:
  {
    "timeEstimate": "<estimated time>",
    "reasoning": "<reasoning for the estimate>"
  }`,
});

/**
 * Genkit flow for estimating task completion time.
 */
const estimateTaskTimeFlow = ai.defineFlow(
  {
    name: 'estimateTaskTimeFlow',
    inputSchema: EstimateTaskTimeInputSchema,
    outputSchema: EstimateTaskTimeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
