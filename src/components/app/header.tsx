import { TaskTickerLogo } from '@/components/icons';

export function AppHeader() {
  return (
    <header className="border-b">
      <div className="w-full max-w-6xl mx-auto p-4 md:px-6 lg:px-8 flex items-center gap-4">
        <TaskTickerLogo className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-headline font-bold text-foreground">
          Task Ticker
        </h1>
      </div>
    </header>
  );
}
