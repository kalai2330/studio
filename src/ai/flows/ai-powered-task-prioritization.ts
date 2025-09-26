'use server';
/**
 * @fileOverview An AI-powered task prioritization flow.
 *
 * - aiPoweredTaskPrioritization - A function that prioritizes tasks based on AI analysis.
 * - AIPoweredTaskPrioritizationInput - The input type for the aiPoweredTaskPrioritization function.
 * - AIPoweredTaskPrioritizationOutput - The return type for the aiPoweredTaskPrioritization function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIPoweredTaskPrioritizationInputSchema = z.object({
  tasks: z
    .array(
      z.object({
        name: z.string().describe('The name of the task.'),
        deadline: z.string().describe('The deadline of the task.'),
        priority: z.string().describe('The priority of the task.'),
        category: z.string().describe('The category of the task.'),
      })
    )
    .describe('The list of tasks to prioritize.'),
});
export type AIPoweredTaskPrioritizationInput = z.infer<
  typeof AIPoweredTaskPrioritizationInputSchema
>;

const AIPoweredTaskPrioritizationOutputSchema = z.object({
  prioritizedTasks: z
    .array(
      z.object({
        name: z.string().describe('The name of the task.'),
        deadline: z.string().describe('The deadline of the task.'),
        priority: z.string().describe('The priority of the task.'),
        category: z.string().describe('The category of the task.'),
        reason: z.string().describe('The reason for the prioritization.'),
      })
    )
    .describe('The list of prioritized tasks with reasons.'),
});
export type AIPoweredTaskPrioritizationOutput = z.infer<
  typeof AIPoweredTaskPrioritizationOutputSchema
>;

export async function aiPoweredTaskPrioritization(
  input: AIPoweredTaskPrioritizationInput
): Promise<AIPoweredTaskPrioritizationOutput> {
  return aiPoweredTaskPrioritizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPoweredTaskPrioritizationPrompt',
  input: {schema: AIPoweredTaskPrioritizationInputSchema},
  output: {schema: AIPoweredTaskPrioritizationOutputSchema},
  prompt: `You are an AI assistant that prioritizes a list of tasks based on their name, deadline, priority and category.

Given the following list of tasks:

{{#each tasks}}
- Name: {{this.name}}, Deadline: {{this.deadline}}, Priority: {{this.priority}}, Category: {{this.category}}
{{/each}}

Prioritize the tasks and provide a reason for the prioritization of each task.
Return the tasks in the order of priority, with the most important task first.
`,
});

const aiPoweredTaskPrioritizationFlow = ai.defineFlow(
  {
    name: 'aiPoweredTaskPrioritizationFlow',
    inputSchema: AIPoweredTaskPrioritizationInputSchema,
    outputSchema: AIPoweredTaskPrioritizationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
