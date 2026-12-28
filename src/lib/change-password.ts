import type { SupabaseClient } from '@supabase/supabase-js';

export async function changeAccountPassword(client: SupabaseClient, userId: string, currentPassword: string, newPassword: string) {
  const { data: { session } } = await client.auth.getSession();
  if (session?.user.id !== userId || !session.user.email) return 'Hyr përsëri në llogari për të ndryshuar fjalëkalimin.';

  const { data, error: verificationError } = await client.auth.signInWithPassword({
    email: session.user.email,
    password: currentPassword,
  });
  if (verificationError?.code === 'invalid_credentials') return 'Fjalëkalimi aktual është i pasaktë.';
  if (verificationError?.status === 429) return 'Prit pak dhe provo përsëri.';
  if (verificationError || data.user?.id !== userId) return 'Nuk u verifikua llogaria. Provo përsëri.';

  const { error } = await client.auth.updateUser({ password: newPassword, current_password: currentPassword });
  if (error?.code === 'current_password_mismatch') return 'Fjalëkalimi aktual është i pasaktë.';
  if (error?.code === 'same_password') return 'Zgjidh një fjalëkalim të ndryshëm nga ai aktual.';
  if (error?.code === 'weak_password') return 'Fjalëkalimi i ri është shumë i dobët. Zgjidh një më të fortë.';
  return error ? 'Fjalëkalimi nuk u ndryshua. Provo përsëri.' : null;
}
