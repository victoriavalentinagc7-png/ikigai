export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

  const isConfigured =
    Boolean(url) &&
    Boolean(anonKey) &&
    !anonKey.includes('INSERTAR_ANON_KEY') &&
    url.startsWith('https://');

  return {
    url: url || 'https://ilmvxcychisfaawtkdui.supabase.co',
    anonKey: anonKey || 'placeholder-anon-key',
    isConfigured,
  };
}
