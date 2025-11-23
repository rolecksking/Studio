import { AppLayout } from '@/components/AppLayout';
import { QuoteList } from '@/components/quotes/QuoteList';

export default function QuotesPage() {
  return (
    <AppLayout>
      <div className="flex flex-col gap-8">
        <h1 className="font-headline text-3xl font-semibold">Quotes</h1>
        <QuoteList />
      </div>
    </AppLayout>
  );
}
