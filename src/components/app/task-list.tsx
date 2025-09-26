import { Loader2, Sparkles } from 'lucide-react';
import type { Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { TaskCard } from './task-card';
import { AddTaskDialog } from './add-task-dialog';

type TaskListProps = {
  incompleteTasks: Task[];
  completeTasks: Task[];
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onPrioritize: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  isPrioritizing: boolean;
};

export function TaskList({
  incompleteTasks,
  completeTasks,
  onToggleComplete,
  onDelete,
  onPrioritize,
  onAddTask,
  isPrioritizing,
}: TaskListProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h2 className="text-2xl font-headline font-semibold">To-Do</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onPrioritize} disabled={isPrioritizing}>
              {isPrioritizing ? (
                <Loader2 className="mr-2 animate-spin" />
              ) : (
                <Sparkles className="mr-2" />
              )}
              Prioritize with AI
            </Button>
            <AddTaskDialog onAddTask={onAddTask} />
          </div>
        </div>
        {incompleteTasks.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {incompleteTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">You've completed all your tasks!</p>
            <p className="text-sm text-muted-foreground">Add a new task to get started.</p>
          </div>
        )}
      </div>

      {completeTasks.length > 0 && (
        <div>
          <h2 className="text-2xl font-headline font-semibold mb-4">Completed</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completeTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
