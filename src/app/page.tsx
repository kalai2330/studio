'use client';

import { useState, useMemo } from 'react';
import type { Task } from '@/lib/types';
import { AppHeader } from '@/components/app/header';
import { ProgressDashboard } from '@/components/app/progress-dashboard';
import { TaskList } from '@/components/app/task-list';
import { getAiPrioritizationAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', name: 'Design the new logo', deadline: new Date(new Date().setDate(new Date().getDate() + 2)), priority: 'High', category: 'Work', completed: false },
    { id: '2', name: 'Schedule a dentist appointment', deadline: new Date(new Date().setDate(new Date().getDate() + 7)), priority: 'Medium', category: 'Personal', completed: false },
    { id: '3', name: 'Buy groceries for the week', deadline: new Date(new Date().setDate(new Date().getDate() + 1)), priority: 'Low', category: 'Errands', completed: true },
    { id: '4', name: 'Finalize Q3 report slides', deadline: new Date(), priority: 'High', category: 'Work', completed: false },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAddTask = (newTask: Omit<Task, 'id' | 'completed'>) => {
    setTasks(prev => [...prev, { ...newTask, id: uuidv4(), completed: false }]);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const handleToggleComplete = (taskId: string) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };
  
  const handlePrioritizeTasks = async () => {
    setIsLoading(true);
    try {
      const nonCompletedTasks = tasks.filter(t => !t.completed);
      const completedTasks = tasks.filter(t => t.completed);
      
      const input = nonCompletedTasks.map(t => ({
        name: t.name,
        deadline: t.deadline.toISOString(),
        priority: t.priority,
        category: t.category,
      }));

      const result = await getAiPrioritizationAction({ tasks: input });
      
      const prioritizedTasks = result.prioritizedTasks.map(pt => {
        const originalTask = nonCompletedTasks.find(t => t.name === pt.name);
        return {
          ...originalTask!,
          aiReasoning: pt.reason,
        };
      });

      setTasks([...prioritizedTasks, ...completedTasks]);

      toast({
        title: "Tasks Prioritized",
        description: "Your tasks have been intelligently re-ordered.",
      });

    } catch (error) {
      console.error("Failed to prioritize tasks:", error);
      toast({
        variant: "destructive",
        title: "Prioritization Failed",
        description: "Could not prioritize tasks at this time. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sortedTasks = useMemo(() => {
    const incomplete = tasks.filter(t => !t.completed);
    const complete = tasks.filter(t => t.completed);
    return { incomplete, complete };
  }, [tasks]);

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="space-y-8">
          <ProgressDashboard tasks={tasks} />
          <TaskList
            incompleteTasks={sortedTasks.incomplete}
            completeTasks={sortedTasks.complete}
            onDelete={handleDeleteTask}
            onToggleComplete={handleToggleComplete}
            onPrioritize={handlePrioritizeTasks}
            onAddTask={handleAddTask}
            isPrioritizing={isLoading}
          />
        </div>
      </main>
    </div>
  );
}
