import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseConfig } from '@/lib/supabase/config';
import type { Booking, Profile } from '@/types/database';
import { MyBookingsClient } from '@/components/bookings/MyBookingsClient';

export const dynamic = 'force-dynamic';

export default async function MisCitasPage() {
  const { isConfigured } = getSupabaseConfig();

  if (!isConfigured) {
    return (
      <MyBookingsClient
        initialProfile={null}
        initialEmail={null}
        initialBookings={[]}
        isAuthenticated={false}
        envConfigured={false}
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <MyBookingsClient
        initialProfile={null}
        initialEmail={null}
        initialBookings={[]}
        isAuthenticated={false}
        envConfigured={true}
      />
    );
  }

  const [profileRes, bookingsRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase
      .from('bookings')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  return (
    <MyBookingsClient
      initialProfile={(profileRes.data as Profile | null) ?? {
        id: user.id,
        full_name: user.user_metadata?.full_name || '',
        phone: user.user_metadata?.phone || '',
        role: 'user',
        created_at: new Date().toISOString(),
      }}
      initialEmail={user.email ?? null}
      initialBookings={(bookingsRes.data as Booking[] | null) ?? []}
      isAuthenticated={true}
      envConfigured={true}
    />
  );
}
