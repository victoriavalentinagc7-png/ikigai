'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import type { Member } from '@/types/database';
import { IkiMascot, type IkiVariant } from '@/components/iki/IkiMascot';
import {
  DotsCluster,
  HairPinClip,
  PaperClipDeco,
  SparkleIcon,
  WashiTape,
} from '@/components/ui/ScrapbookDecorations';

interface MemberPhotocardsProps {
  members: Member[];
  selectedMemberId: string | null;
  onSelectMember: (member: Member) => void;
}

export function MemberPhotocards({
  members,
  selectedMemberId,
  onSelectMember,
}: MemberPhotocardsProps) {
  const activeMember =
    members.find((m) => m.id === selectedMemberId) ?? members[0] ?? null;

  if (members.length === 0) {
    return (
      <div className="scrapbook-card p-5 text-center">
        <p className="font-display text-sm font-bold text-navy">
          Aún no hay integrantes cargadas en Supabase
        </p>
        <p className="mt-1 text-xs text-dull-gray">
          Ejecuta el script SQL en Supabase para precargar las 5 integrantes de IKIGAI.
        </p>
      </div>
    );
  }

  return (
    <section aria-labelledby="members-heading" className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <span className="font-script text-xl text-vibrant-pink">
            Photocard Collection
          </span>
          <h2
            id="members-heading"
            className="font-display text-xl font-extrabold tracking-tight text-navy"
          >
            Las 5 Integrantes
          </h2>
        </div>
        <span className="rounded-full border border-navy/25 bg-white px-2.5 py-1 font-sporty text-[11px] font-bold uppercase tracking-wider text-dull-blue">
          Toca una card ✨
        </span>
      </div>

      {/* Horizontal swipeable K-pop Photocard strip */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 pt-2">
        {members.map((member, index) => {
          const isSelected = activeMember?.id === member.id;
          const variant = (((member.display_order - 1) % 5) + 1) as IkiVariant;
          const tilt = index % 2 === 0 ? '-rotate-1' : 'rotate-1';

          return (
            <motion.button
              key={member.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectMember(member)}
              className={`photocard-frame group relative w-36 shrink-0 snap-center text-left transition-all ${tilt} ${
                isSelected
                  ? 'ring-2 ring-vibrant-pink ring-offset-2 ring-offset-light-gray'
                  : 'opacity-90 hover:opacity-100'
              }`}
            >
              {/* Top paperclip / washi decoration */}
              <PaperClipDeco
                className="pointer-events-none absolute -right-1 -top-3 z-10 h-8 w-5"
                color={member.accent_color || '#3A86FF'}
              />

              {/* Holographic photocard window */}
              <div
                className="relative flex h-36 flex-col items-center justify-center overflow-hidden rounded-xl border border-navy/20 bg-light-gray"
                style={{
                  backgroundImage: `radial-gradient(circle at 20% 20%, ${member.accent_color}26, transparent 65%)`,
                }}
              >
                <div className="pointer-events-none absolute inset-0 bg-holo-sheen opacity-70" />
                <IkiMascot
                  variant={variant}
                  versionName={member.iki_version_name}
                  accentColor={member.accent_color}
                  avatarUrl={member.avatar_url}
                  size="sm"
                  showPlaceholderBadge={false}
                />
                <span
                  className="mt-1.5 rounded-full px-2 py-0.5 font-sporty text-[10px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: member.accent_color || '#1B263B' }}
                >
                  #{member.display_order} • {member.iki_version_name}
                </span>
              </div>

              {/* Photocard footer */}
              <div className="mt-2 px-1 pb-0.5">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-extrabold text-navy">
                    {member.stage_name}
                  </p>
                  {isSelected && (
                    <SparkleIcon className="h-4 w-4" color="#FF4D8D" />
                  )}
                </div>
                <p className="truncate text-[11px] font-medium text-dull-gray">
                  {member.specialty}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Member Detail + Custom Iki Card */}
      <AnimatePresence mode="wait">
        {activeMember && (
          <motion.div
            key={activeMember.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="scrapbook-card relative overflow-visible p-4"
          >
            <WashiTape className="absolute -top-2.5 left-5" color="bg-pinky/80" />
            <HairPinClip
              className="absolute -top-2.5 right-4 h-4 w-10"
              color={activeMember.accent_color || '#F48FB1'}
            />
            <DotsCluster
              className="pointer-events-none absolute bottom-2 right-2 h-7 w-12 opacity-60"
              color="#A9BCD0"
            />

            <div className="mt-1 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <IkiMascot
                variant={(((activeMember.display_order - 1) % 5) + 1) as IkiVariant}
                versionName={activeMember.iki_version_name}
                memberName={activeMember.stage_name}
                accentColor={activeMember.accent_color}
                avatarUrl={activeMember.avatar_url}
                size="md"
              />

              <div className="flex-1 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-navy/20 bg-light-gray px-2.5 py-0.5 text-[11px] font-bold text-dull-blue">
                  <Star className="h-3 w-3 fill-warm-orange text-warm-orange" />
                  <span>{activeMember.specialty}</span>
                </div>

                <h3 className="mt-1.5 font-display text-xl font-black text-navy">
                  {activeMember.stage_name}
                  <span className="ml-2 font-script text-xl font-normal text-vibrant-pink">
                    x {activeMember.iki_version_name}
                  </span>
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-dull-blue">
                  {activeMember.bio}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <Link
                    href="/agendar?tipo=clase_baile"
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-navy bg-navy px-3 py-1.5 text-xs font-bold text-white transition-transform active:scale-95"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-pinky" />
                    <span>Tomar clase con IKIGAI</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
