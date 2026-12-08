import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseConfig } from '@/lib/supabase/config';
import type { Announcement, Booking, Member } from '@/types/database';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const { isConfigured } = getSupabaseConfig();

  if (!isConfigured) {
    return (
      <div className="scrapbook-card p-6 text-center">
        <h1 className="font-display text-lg font-black text-navy">
          Configura Supabase primero
        </h1>
        <p className="mt-1 text-xs text-dull-gray">
          Agrega tu clave ANON de Supabase en <code>.env.local</code> para
          habilitar el Panel Administrativo.
        </p>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth?next=/admin');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    return (
      <div className="scrapbook-card space-y-3 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-navy bg-rose-100 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="font-display text-xl font-black text-navy">
          Acceso solo para Administradoras
        </h1>
        <p className="text-xs leading-relaxed text-dull-blue">
          Tu cuenta actual tiene rol <strong>user</strong>. Para acceder al
          panel de IKIGAI, actualiza tu columna <code>role</code> a{' '}
          <code>&apos;admin&apos;</code> en la tabla <code>profiles</code> de
          Supabase.
        </p>
        <Link
          href="/"
          className="inline-block rounded-2xl border-2 border-navy bg-navy px-4 py-2.5 text-xs font-extrabold text-white"
        >
          Volver al Inicio
        </Link>
      </div>
    );
  }

  const [bookingsRes, membersRes, announcementsRes] = await Promise.all([
    supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('members')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  return (
    <AdminDashboardClient
      initialBookings={(bookingsRes.data as Booking[] | null) ?? []}
      initialMembers={(membersRes.data as Member[] | null) ?? []}
      initialAnnouncements={
        (announcementsRes.data as Announcement[] | null) ?? []
      }
    />
  );
}
