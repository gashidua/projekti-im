import { createClient } from '@supabase/supabase-js';
import { corsHeaders } from '@supabase/supabase-js/cors';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

const authOptions = { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false };

function response(status: number, body: { created: true } | { error: string }) {
  return Response.json(body, { status, headers: corsHeaders });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== 'POST') return response(405, { error: 'method_not_allowed' });

  const token = request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  const apiKey = request.headers.get('apikey');
  if (!token || !apiKey) return response(401, { error: 'sign_in_required' });

  const url = Deno.env.get('SUPABASE_URL');
  if (!url) return response(500, { error: 'missing_configuration' });

  try {
    const caller = createClient(url, apiKey, { auth: authOptions });
    const { data: { user }, error: authError } = await caller.auth.getUser(token);
    if (authError || !user) return response(401, { error: 'invalid_session' });
    if (user.app_metadata.role !== 'admin') return response(403, { error: 'admin_required' });

    const input = await request.json().catch(() => null) as { email?: unknown; password?: unknown } | null;
    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input?.password === 'string' ? input.password : '';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return response(400, { error: 'invalid_email' });
    if (password.length < 8 || !password.trim() || new TextEncoder().encode(password).length > 72) return response(400, { error: 'invalid_password' });

    const serverKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!serverKey) return response(500, { error: 'missing_configuration' });

    const admin = createClient(url, serverKey, { auth: authOptions });
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: 'client' },
    });
    if (error?.code === 'email_exists' || error?.code === 'user_already_exists') return response(409, { error: 'email_in_use' });
    if (error?.code === 'weak_password' || error?.code === 'validation_failed') return response(400, { error: 'invalid_credentials' });
    if (error || !data.user) return response(502, { error: 'creation_failed' });

    return response(201, { created: true });
  } catch {
    return response(502, { error: 'creation_failed' });
  }
});
