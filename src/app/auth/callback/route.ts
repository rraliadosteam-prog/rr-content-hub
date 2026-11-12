import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function destinoSeguro(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/select-project';
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = destinoSeguro(url.searchParams.get('next'));

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=oauth_code_missing', url.origin));
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/login?error=auth_not_configured', url.origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error('[auth/callback] no se pudo crear la sesión:', error.message);
    return NextResponse.redirect(new URL('/login?error=oauth_exchange_failed', url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
