'use server';

import { 
  aiPoweredTaskPrioritization, 
  type AIPoweredTaskPrioritizationInput 
} from '@/ai/flows/ai-powered-task-prioritization';
import { 
  estimateTaskTime, 
  type EstimateTaskTimeInput 
} from '@/ai/flows/ai-suggested-time-estimates';

export async function getAiTimeEstimateAction(input: EstimateTaskTimeInput) {
  const result = await estimateTaskTime(input);
  return result;
}

export async function getAiPrioritizationAction(input: AIPoweredTaskPrioritizationInput) {
  const result = await aiPoweredTaskPrioritization(input);
  return result;
}
