'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CalendarIcon, Lightbulb, Loader2, Plus, Sparkles } from 'lucide-react';
import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { getAiTimeEstimateAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'Task name must be at least 2 characters.',
  }),
  category: z.string().min(2, {
    message: 'Category must be at least 2 characters.',
  }),
  priority: z.enum(['Low', 'Medium', 'High']),
  deadline: z.date({
    required_error: 'A deadline is required.',
  }),
  timeEstimate: z.string().optional(),
});

type AddTaskDialogProps = {
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
};

const promptGuide = [
    { title: "Decide the Goal", description: "What do you want to accomplish? e.g., 'Finish the report'" },
    { title: "Add Key Details", description: "Include specifics. e.g., 'for the Q3 financial review'" },
    { title: "Set Constraints", description: "Any limitations? e.g., 'using the new template'" },
];

export function AddTaskDialog({ onAddTask }: AddTaskDialogProps) {
  const [open, setOpen] = useState(false);
  const [isEstimating, setIsEstimating] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      category: '',
      priority: 'Medium',
      timeEstimate: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    onAddTask(values);
    form.reset();
    setOpen(false);
    toast({
      title: 'Task Added',
      description: `"${values.name}" has been added to your list.`,
    });
  }

  const handleGetAiEstimate = async () => {
    const taskName = form.getValues('name');
    if (!taskName) {
      form.setError('name', { type: 'manual', message: 'Please enter a task name first.' });
      return;
    }
    setIsEstimating(true);
    try {
      const result = await getAiTimeEstimateAction({ taskDescription: taskName });
      form.setValue('timeEstimate', result.timeEstimate);
      toast({
        title: 'AI Time Estimate Generated',
        description: `Suggested time: ${result.timeEstimate}. ${result.reasoning}`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Estimation Failed',
        description: 'Could not get an AI estimate at this time.',
      });
    } finally {
      setIsEstimating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2" />
          Add Task
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add a New Task</DialogTitle>
          <DialogDescription>
            Fill in the details for your new task. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Task Name</FormLabel>
                     <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-muted-foreground gap-1 text-xs px-2 h-7">
                                <Lightbulb className="w-3 h-3" />
                                Prompt Guide
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80">
                            <div className="grid gap-4">
                                <div className="space-y-2">
                                    <h4 className="font-medium leading-none">Writing Good Prompts</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Better descriptions lead to better AI estimates.
                                    </p>
                                </div>
                                <div className="grid gap-2">
                                    {promptGuide.map((item) => (
                                        <div key={item.title} className="text-sm">
                                            <p className="font-semibold">{item.title}</p>
                                            <p className="text-muted-foreground">{item.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                  </div>
                  <FormControl>
                    <Textarea placeholder="e.g., 'Draft a proposal for the new marketing campaign...'" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input placeholder="Work, Personal..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Deadline</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="timeEstimate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Time Estimate (Optional)</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input placeholder="e.g., 2 hours" {...field} />
                    </FormControl>
                    <Button type="button" variant="outline" size="icon" onClick={handleGetAiEstimate} disabled={isEstimating}>
                      {isEstimating ? <Loader2 className="animate-spin" /> : <Sparkles />}
                      <span className="sr-only">Get AI Estimate</span>
                    </Button>
                  </div>
                  <FormDescription>
                    Get an AI-suggested time estimate based on your task name.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">Save Task</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
