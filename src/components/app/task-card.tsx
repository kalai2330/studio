import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { Calendar as CalendarIcon, Trash2, Lightbulb } from 'lucide-react';

import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


type TaskCardProps = {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
};

const priorityVariantMap: Record<Task['priority'], 'destructive' | 'secondary' | 'default'> = {
  High: 'destructive',
  Medium: 'secondary',
  Low: 'default',
};


export function TaskCard({ task, onToggleComplete, onDelete }: TaskCardProps) {
  const getDeadlineInfo = (deadline: Date) => {
    if (isToday(deadline)) return { text: 'Today', className: 'text-accent-foreground bg-accent' };
    if (isTomorrow(deadline)) return { text: 'Tomorrow', className: 'text-orange-600' };
    if (isPast(deadline) && !task.completed) return { text: 'Overdue', className: 'text-destructive' };
    return { text: format(deadline, 'MMM d'), className: 'text-muted-foreground' };
  };

  const deadlineInfo = getDeadlineInfo(task.deadline);
  
  return (
    <Card
      className={cn(
        'transition-all duration-300 hover:shadow-lg',
        task.completed ? 'bg-card/50' : 'bg-card'
      )}
    >
      <CardHeader className="flex flex-row items-start gap-4 space-y-0 p-4">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={() => onToggleComplete(task.id)}
          aria-labelledby={`task-name-${task.id}`}
          className="mt-1"
        />
        <div className="flex-1 grid gap-1">
          <CardTitle
            id={`task-name-${task.id}`}
            className={cn(
              'text-lg font-medium transition-colors',
              task.completed && 'line-through text-muted-foreground'
            )}
          >
            {task.name}
          </CardTitle>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => onDelete(task.id)}>
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Delete task</span>
        </Button>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center gap-2">
                <Badge variant={priorityVariantMap[task.priority]}>{task.priority}</Badge>
                <Badge variant="outline">{task.category}</Badge>
            </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
        <div className={cn('flex items-center gap-2 text-sm font-medium', deadlineInfo.className)}>
          <CalendarIcon className="h-4 w-4" />
          <span>{deadlineInfo.text}</span>
          {task.timeEstimate && <span className="text-muted-foreground font-normal">· {task.timeEstimate}</span>}
        </div>
        {task.aiReasoning && (
             <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground">
                        <Lightbulb className="h-4 w-4" />
                    </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                    <p>{task.aiReasoning}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )}
      </CardFooter>
    </Card>
  );
}
