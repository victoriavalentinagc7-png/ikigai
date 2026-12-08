'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CalendarHeart,
  MapPin,
  Megaphone,
  Mic2,
  Sparkles,
} from 'lucide-react';
import type { Announcement, Member } from '@/types/database';
import { IkiMascot, type IkiVariant } from '@/components/iki/IkiMascot';
import { IkiP5Stage } from '@/components/iki/IkiP5Stage';
import { MemberPhotocards } from '@/components/home/MemberPhotocards';
import {
  DotsCluster,
  PaperClipDeco,
  SparkleIcon,
} from '@/components/ui/ScrapbookDecorations';

interface HomeClientProps {
  members: Member[];
  announcements: Announcement[];
  envConfigured: boolean;
}

export function HomeClient({
  members,
  announcements,
  envConfigured,
}: HomeClientProps) {
  const [selectedMember, setSelectedMember] = useState<Member | null>(
    members[0] ?? null
  );

  const heroAccent = selectedMember?.accent_color || '#FF4D8D';
  const heroVariant = selectedMember
    ? ((((selectedMember.display_order - 1) % 5) + 1) as IkiVariant)
    : 1;

  return (
    <div className="space-y-6">
      {!envConfigured && (
        <div className="rounded-2xl border-2 border-warm-orange bg-warm-orange/15 p-3 text-xs text-navy">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warm-orange" />
            <div>
              <p className="font-bold">Configuración Supabase pendiente</p>
              <p className="mt-0.5 text-dull-blue">
                Agrega tu{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{' '}
                en <code className="font-mono">.env.local</code> y ejecuta{' '}
                <code className="font-mono">supabase/schema.sql</code> para activar
                datos en vivo.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Hero Banner with p5.js Stage & Mascot Iki */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-[28px] border-2 border-navy bg-navy p-5 text-white shadow-sticker"
      >
        {/* Interactive p5.js Stage Canvas */}
        <IkiP5Stage accentColor={heroAccent} />

        {/* Subtle decorative dots */}
        <DotsCluster
          className="pointer-events-none absolute left-3 top-3 h-7 w-12 opacity-30"
          color="#A9BCD0"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pinky/50 bg-white/10 px-3 py-1 text-[11px] font-semibold text-pinky backdrop-blur-xs">
              <MapPin className="h-3.5 w-3.5 text-vibrant-pink" />
              Maturín • Monagas, Venezuela
            </span>
            <span className="rounded-full bg-electric-blue/25 px-2.5 py-1 font-sporty text-[10px] font-bold uppercase tracking-wider text-washed-blue">
              Toca el fondo ✨ p5.js
            </span>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <div className="flex-1">
              <p className="font-script text-2xl text-pinky">
                Dance Crew Oficial
              </p>
              <h1 className="font-display text-4xl font-black leading-none tracking-tight text-white">
                IKIGAI
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-washed-blue">
                5 chicas apasionadas por el K-pop llevando coreografías, energía
                y shows inolvidables a todo Maturín.
              </p>
            </div>

            <div className="animate-float-slow shrink-0">
              <IkiMascot
                variant={heroVariant}
                versionName={selectedMember?.iki_version_name || 'Iki Mascota'}
                accentColor={heroAccent}
                avatarUrl={selectedMember?.avatar_url}
                size="sm"
                showPlaceholderBadge={false}
              />
            </div>
          </div>

          {/* Quick Iki version switcher hint */}
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-washed-blue">
            <Sparkles className="h-3.5 w-3.5 text-warm-orange" />
            <span>
              Mascota oficial: <strong className="text-white">IKI</strong>{' '}
              ({members.length > 0 ? members.length : 5} versiones únicas del crew)
            </span>
          </div>

          {/* Quick CTA buttons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Link
              href="/agendar"
              className="relative flex items-center justify-center gap-1.5 rounded-2xl border-2 border-navy bg-vibrant-pink px-3 py-3 font-display text-xs font-extrabold text-white shadow-[2px_3px_0px_#FFFFFF] transition-transform active:translate-y-0.5"
            >
              <CalendarHeart className="h-4 w-4" />
              <span>Agendar a IKIGAI</span>
              <SparkleIcon
                className="absolute -right-1.5 -top-1.5 h-4 w-4"
                color="#FF8A5B"
              />
            </Link>

            <Link
              href="/agendar?tipo=audicion"
              className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-pinky bg-white px-3 py-3 font-display text-xs font-extrabold text-navy shadow-[2px_3px_0px_#F48FB1] transition-transform active:translate-y-0.5"
            >
              <Mic2 className="h-4 w-4 text-electric-blue" />
              <span>Audicionar</span>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Banner de Estado de Audiciones (Announcements from Supabase) */}
      <section aria-labelledby="announcements-heading">
        {announcements.length > 0 ? (
          <div className="space-y-3">
            {announcements.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative overflow-hidden rounded-3xl border-2 border-navy bg-gradient-to-r from-pinky/30 via-white to-electric-blue/15 p-4 shadow-sticker-pink"
              >
                <PaperClipDeco
                  className="pointer-events-none absolute right-3 -top-2 h-8 w-5"
                  color="#FF4D8D"
                />
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-navy bg-vibrant-pink text-white">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <div className="flex-1 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-navy px-2 py-0.5 font-sporty text-[10px] font-bold uppercase tracking-wider text-pinky">
                        Anuncio Activo
                      </span>
                    </div>
                    <h2
                      id="announcements-heading"
                      className="mt-1 font-display text-sm font-extrabold text-navy"
                    >
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-dull-blue">
                      {item.description}
                    </p>
                    <Link
                      href="/agendar?tipo=audicion"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-extrabold text-vibrant-pink underline decoration-2 underline-offset-2"
                    >
                      <span>Enviar mi audición ahora</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border-2 border-dashed border-dull-gray/50 bg-white/80 p-4 text-center">
            <h2
              id="announcements-heading"
              className="font-display text-sm font-bold text-navy"
            >
              Estado de Audiciones
            </h2>
            <p className="mt-1 text-xs text-dull-gray">
              No hay convocatorias activas en este momento. ¡Igual puedes enviarnos
              tu solicitud o seguir a IKIGAI en Maturín!
            </p>
          </div>
        )}
      </section>

      {/* Interactive K-pop Photocard Section */}
      <MemberPhotocards
        members={members}
        selectedMemberId={selectedMember?.id ?? null}
        onSelectMember={(member) => setSelectedMember(member)}
      />

      {/* Quick Services Overview */}
      <section className="scrapbook-card bg-dots-pink bg-dots-sm p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-extrabold text-navy">
            ¿Qué hacemos en Maturín?
          </h2>
          <SparkleIcon className="h-5 w-5" color="#3A86FF" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Link
            href="/agendar?tipo=show_evento"
            className="rounded-2xl border-2 border-navy bg-white p-2.5 transition-transform active:scale-95"
          >
            <span className="block font-sporty text-xs font-bold uppercase text-vibrant-pink">
              Shows
            </span>
            <span className="mt-0.5 block text-[11px] font-medium text-dull-blue">
              Eventos & Tarimas
            </span>
          </Link>
          <Link
            href="/agendar?tipo=clase_baile"
            className="rounded-2xl border-2 border-navy bg-white p-2.5 transition-transform active:scale-95"
          >
            <span className="block font-sporty text-xs font-bold uppercase text-electric-blue">
              Clases
            </span>
            <span className="mt-0.5 block text-[11px] font-medium text-dull-blue">
              Workshops K-pop
            </span>
          </Link>
          <Link
            href="/agendar?tipo=colaboracion"
            className="rounded-2xl border-2 border-navy bg-white p-2.5 transition-transform active:scale-95"
          >
            <span className="block font-sporty text-xs font-bold uppercase text-warm-orange">
              Collabs
            </span>
            <span className="mt-0.5 block text-[11px] font-medium text-dull-blue">
              Dance Covers
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
