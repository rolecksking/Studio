import { AppLayout } from '@/components/AppLayout';
import { ProfileForm } from '@/components/profile/ProfileForm';

export default function ProfilePage() {
  return (
    <AppLayout>
      <div className="flex flex-col gap-8">
        <h1 className="font-headline text-3xl font-semibold">My Profile</h1>
        <ProfileForm />
      </div>
    </AppLayout>
  );
}
