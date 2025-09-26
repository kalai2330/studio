export type Task = {
  id: string;
  name: string;
  deadline: Date;
  priority: 'Low' | 'Medium' | 'High';
  category: string;
  completed: boolean;
  timeEstimate?: string;
  aiReasoning?: string;
};
