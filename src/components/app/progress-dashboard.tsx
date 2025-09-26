import type { Task } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

type ProgressDashboardProps = {
  tasks: Task[];
};

export function ProgressDashboard({ tasks }: ProgressDashboardProps) {
  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Your Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <p>Tasks Completed</p>
          <p className="font-semibold text-foreground">
            {completedTasks} / {totalTasks}
          </p>
        </div>
        <Progress value={progressPercentage} aria-label={`${Math.round(progressPercentage)}% of tasks complete`} />
      </CardContent>
    </Card>
  );
}
