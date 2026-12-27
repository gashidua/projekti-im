import { AdminOnly } from '@/components/AdminOnly';
import { EventListScreen } from '@/components/EventListScreen';
import { useAccount } from '@/lib/account';

export default function EventetEMia() {
  const { user } = useAccount();
  return <AdminOnly><EventListScreen key={user?.id} mine /></AdminOnly>;
}
