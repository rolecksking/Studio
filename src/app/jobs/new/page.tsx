import { AppLayout } from '@/components/AppLayout';
import { NewJobForm } from '@/components/jobs/NewJobForm';

export default function NewJobPage() {
  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl py-8">
        <NewJobForm />
      </div>
    </AppLayout>
  );
}
