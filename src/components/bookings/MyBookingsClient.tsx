'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarPlus,
  LogOut,
  MapPin,
  MessageSquareText,
  Phone,
  Radio,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getSupabaseConfig } from '@/lib/supabase/config';
import {
  BOOKING_STATUS_META,
  BOOKING_TYPE_META,
  type Booking,
  type Profile,
} from '@/types/database';
import {
  PaperClipDeco,
  SparkleIcon,
} from '@/components/ui/ScrapbookDecorations';

interface MyBookingsClientProps {
  initialProfile: Profile | null;
  initialEmail: string | null;
  initialBookings: Booking[];
  isAuthenticated: boolean;
  envConfigured: boolean;
}

export function MyBookingsClient({
  initialProfile,
  initialEmail,
  initialBookings,
  isAuthenticated,
  envConfigured,
}: MyBookingsClientProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  useEffect(() => {
    if (!envConfigured || !isAuthenticated || !initialProfile?.id) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`my-bookings-${initialProfile.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `user_id=eq.${initialProfile.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const created = payload.new as Booking;
            setBookings((prev) => [
              created,
              ...prev.filter((b) => b.id !== created.id),
            ]);
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as Booking;
            setBookings((prev) =>
              prev.map((b) => (b.id === updated.id ? updated : b))
            );
          } else if (payload.eventType === 'DELETE') {
            const removed = payload.old as { id: string };
            setBookings((prev) => prev.filter((b) => b.id !== removed.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [envConfigured, isAuthenticated, initialProfile?.id]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  if (!isAuthenticated) {
    return (
      <div className="scrapbook-card space-y-4 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-navy bg-pinky/40 text-navy">
          <UserCircle2 className="h-8 w-8" />
        </div>
        <div>
          <h1 className="font-display text-xl font-black text-navy">
            Mis Citas y Audiciones
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-dull-blue">
            Inicia sesión para consultar el historial de tus solicitudes,
            audiciones y respuestas del crew en tiempo real.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Link
            href="/auth?next=/mis-citas"
            className="rounded-2xl border-2 border-navy bg-vibrant-pink px-4 py-3 font-display text-sm font-black text-white shadow-sticker"
          >
            Iniciar sesión / Registrarme
          </Link>
          <Link
            href="/agendar"
            className="rounded-2xl border-2 border-navy bg-white px-4 py-2.5 text-xs font-extrabold text-navy"
          >
            Agendar sin iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* User Profile Card */}
      <section className="scrapbook-card relative overflow-visible p-4">
        <SparkleIcon
          className="absolute -right-2 -top-2 h-5 w-5"
          color="#FF4D8D"
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-script text-xl text-vibrant-pink">
              Mi Perfil IKIGAI
            </span>
            <h1 className="font-display text-lg font-black text-navy">
              {initialProfile?.full_name || initialEmail || 'Fan / Artista'}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-dull-gray">
              {initialEmail && <span>{initialEmail}</span>}
              {initialProfile?.phone && (
                <span className="inline-flex items-center gap-1 font-semibold text-dull-blue">
                  <Phone className="h-3 w-3 text-electric-blue" />
                  {initialProfile.phone}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-navy/25 bg-light-gray px-2.5 py-1.5 text-[11px] font-bold text-navy hover:border-navy"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Salir</span>
          </button>
        </div>

        {initialProfile?.role === 'admin' && (
          <Link
            href="/admin"
            className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border-2 border-navy bg-navy px-3 py-2 text-xs font-extrabold text-pinky"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Ir al Panel Administrativo</span>
          </Link>
        )}
      </section>

      {/* Bookings Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-black text-navy">
            Mis Citas y Audiciones
          </h2>
          <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <Radio className="h-3 w-3 animate-pulse" />
            <span>Estado sincronizado en tiempo real</span>
          </p>
        </div>

        <Link
          href="/agendar"
          className="inline-flex items-center gap-1 rounded-xl border-2 border-navy bg-pinky px-3 py-1.5 text-xs font-extrabold text-navy"
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          <span>Nueva</span>
        </Link>
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-dull-gray/50 bg-white/80 p-6 text-center">
          <p className="font-display text-sm font-bold text-navy">
            Todavía no tienes solicitudes registradas
          </p>
          <p className="mt-1 text-xs text-dull-gray">
            Agenda un show en Maturín, reserva tu clase K-pop o envía tu
            audición.
          </p>
          <Link
            href="/agendar"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-navy bg-vibrant-pink px-4 py-2 text-xs font-extrabold text-white"
          >
            Agendar ahora
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {bookings.map((booking) => {
            const typeMeta = BOOKING_TYPE_META[booking.booking_type];
            const statusMeta = BOOKING_STATUS_META[booking.status];

            return (
              <motion.article
                key={booking.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="scrapbook-card relative overflow-visible p-4"
              >
                <PaperClipDeco
                  className="pointer-events-none absolute -top-2.5 right-4 h-7 w-5"
                  color={typeMeta.color}
                />

                <div className="flex flex-wrap items-center gap-2 pr-6">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${typeMeta.bg}`}
                  >
                    {typeMeta.shortLabel}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-navy">
                  {booking.song_or_details}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] font-medium text-dull-gray">
                  {booking.event_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-vibrant-pink" />
                      {booking.event_date}
                      {booking.event_time ? ` • ${booking.event_time}` : ''}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-electric-blue" />
                    {booking.location}
                  </span>
                </div>

                {booking.audition_video_url && (
                  <a
                    href={booking.audition_video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block break-all text-[11px] font-bold text-electric-blue underline"
                  >
                    Ver video enviado →
                  </a>
                )}

                {booking.admin_notes && booking.admin_notes.trim() !== '' && (
                  <div className="mt-3 rounded-2xl border border-pinky bg-pinky/15 p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-navy">
                      <MessageSquareText className="h-3.5 w-3.5 text-vibrant-pink" />
                      Nota de IKIGAI
                    </p>
                    <p className="mt-1 text-xs font-medium text-navy">
                      {booking.admin_notes}
                    </p>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
