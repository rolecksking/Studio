import { AppLayout } from '@/components/AppLayout';
import { ClientList } from '@/components/clients/ClientList';

export default function ClientsPage() {
  return (
    <AppLayout>
      <div className="flex flex-col gap-8">
        <h1 className="font-headline text-3xl font-semibold">Clients</h1>
        <ClientList />
      </div>
    </AppLayout>
  );
}
