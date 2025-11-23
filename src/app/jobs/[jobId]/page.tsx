import { AppLayout } from '@/components/AppLayout';
import { EditJobForm } from '@/components/jobs/EditJobForm';

export default function EditJobPage({ params }: { params: { jobId: string } }) {
  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl py-8">
        <EditJobForm jobId={params.jobId} />
      </div>
    </AppLayout>
  );
}
