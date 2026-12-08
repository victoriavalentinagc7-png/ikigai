'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  Megaphone,
  PlusCircle,
  Save,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  BOOKING_STATUS_META,
  BOOKING_TYPE_META,
  type Announcement,
  type Booking,
  type BookingStatus,
  type BookingType,
  type Member,
} from '@/types/database';
import { IkiMascot, type IkiVariant } from '@/components/iki/IkiMascot';
import { SparkleIcon } from '@/components/ui/ScrapbookDecorations';

interface AdminDashboardClientProps {
  initialBookings: Booking[];
  initialMembers: Member[];
  initialAnnouncements: Announcement[];
}

export function AdminDashboardClient({
  initialBookings,
  initialMembers,
  initialAnnouncements,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<
    'bookings' | 'members' | 'announcements'
  >('bookings');

  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [typeFilter, setTypeFilter] = useState<'all' | BookingType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialBookings.map((b) => [b.id, b.admin_notes ?? ''])
    )
  );
  const [savingBookingId, setSavingBookingId] = useState<string | null>(null);

  // Members state
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [savingMemberId, setSavingMemberId] = useState<string | null>(null);

  // Announcements state
  const [announcements, setAnnouncements] =
    useState<Announcement[]>(initialAnnouncements);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creatingAnnouncement, setCreatingAnnouncement] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);

  function showToast(msg: string) {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 3200);
  }

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchType = typeFilter === 'all' || b.booking_type === typeFilter;
      const matchStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchType && matchStatus;
    });
  }, [bookings, typeFilter, statusFilter]);

  const stats = useMemo(
    () => ({
      total: bookings.length,
      pendiente: bookings.filter((b) => b.status === 'pendiente').length,
      aprobada: bookings.filter((b) => b.status === 'aprobada').length,
      audicion: bookings.filter((b) => b.booking_type === 'audicion').length,
    }),
    [bookings]
  );

  async function updateBooking(
    bookingId: string,
    updates: Partial<Pick<Booking, 'status' | 'admin_notes'>>
  ) {
    setSavingBookingId(bookingId);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('bookings')
      .update(updates)
      .eq('id', bookingId)
      .select('*')
      .single();

    setSavingBookingId(null);
    if (error) {
      showToast(`Error: ${error.message}`);
      return;
    }

    const updated = data as Booking;
    setBookings((prev) =>
      prev.map((b) => (b.id === updated.id ? updated : b))
    );
    showToast('Solicitud actualizada en Supabase ✨');
  }

  function handleMemberField(
    id: string,
    field: keyof Member,
    value: string
  ) {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  }

  async function saveMember(member: Member) {
    setSavingMemberId(member.id);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('members')
      .update({
        stage_name: member.stage_name,
        specialty: member.specialty,
        bio: member.bio,
        iki_version_name: member.iki_version_name,
        avatar_url: member.avatar_url ?? '',
        accent_color: member.accent_color,
      })
      .eq('id', member.id)
      .select('*')
      .single();

    setSavingMemberId(null);
    if (error) {
      showToast(`Error: ${error.message}`);
      return;
    }

    const updated = data as Member;
    setMembers((prev) =>
      prev.map((m) => (m.id === updated.id ? updated : m))
    );
    showToast(`Integrante ${updated.stage_name} actualizada 💖`);
  }

  async function toggleAnnouncement(item: Announcement) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('announcements')
      .update({ is_active: !item.is_active })
      .eq('id', item.id)
      .select('*')
      .single();

    if (error) {
      showToast(`Error: ${error.message}`);
      return;
    }
    const updated = data as Announcement;
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === updated.id ? updated : a))
    );
    showToast(
      updated.is_active ? 'Anuncio activado en Inicio' : 'Anuncio pausado'
    );
  }

  async function createAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;
    setCreatingAnnouncement(true);

    const supabase = createClient();
    const { data, error } = await supabase
      .from('announcements')
      .insert({
        title: newTitle.trim(),
        description: newDescription.trim(),
        is_active: true,
      })
      .select('*')
      .single();

    setCreatingAnnouncement(false);
    if (error) {
      showToast(`Error: ${error.message}`);
      return;
    }

    setAnnouncements((prev) => [data as Announcement, ...prev]);
    setNewTitle('');
    setNewDescription('');
    showToast('Nuevo anuncio publicado 📢');
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="relative rounded-3xl border-2 border-navy bg-navy p-4 text-white shadow-sticker">
        <SparkleIcon
          className="absolute right-3 top-3 h-5 w-5"
          color="#FF4D8D"
        />
        <div className="flex items-center gap-2 text-pinky">
          <ShieldCheck className="h-5 w-5" />
          <span className="font-sporty text-xs font-bold uppercase tracking-wider">
            Acceso Administrador
          </span>
        </div>
        <h1 className="mt-1 font-display text-2xl font-black">
          Panel IKIGAI Crew
        </h1>
        <p className="text-xs text-washed-blue">
          Gestiona solicitudes de eventos, clases, audiciones e integrantes.
        </p>

        {/* Quick stats */}
        <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
          <div className="rounded-xl bg-white/10 p-2">
            <span className="block font-display text-base font-black">
              {stats.total}
            </span>
            <span className="text-[10px] text-washed-blue">Total</span>
          </div>
          <div className="rounded-xl bg-warm-orange/20 p-2">
            <span className="block font-display text-base font-black text-warm-orange">
              {stats.pendiente}
            </span>
            <span className="text-[10px] text-washed-blue">Pendientes</span>
          </div>
          <div className="rounded-xl bg-emerald-500/20 p-2">
            <span className="block font-display text-base font-black text-emerald-300">
              {stats.aprobada}
            </span>
            <span className="text-[10px] text-washed-blue">Aprobadas</span>
          </div>
          <div className="rounded-xl bg-pinky/20 p-2">
            <span className="block font-display text-base font-black text-pinky">
              {stats.audicion}
            </span>
            <span className="text-[10px] text-washed-blue">Audiciones</span>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl border-2 border-navy bg-pinky/40 px-3 py-2 text-center text-xs font-extrabold text-navy">
          {feedback}
        </div>
      )}

      {/* Section Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border-2 border-navy bg-white p-1">
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-extrabold ${
            activeTab === 'bookings' ? 'bg-navy text-white' : 'text-dull-gray'
          }`}
        >
          <ClipboardList className="h-3.5 w-3.5" />
          <span>Solicitudes</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('members')}
          className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-extrabold ${
            activeTab === 'members' ? 'bg-navy text-white' : 'text-dull-gray'
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          <span>Integrantes</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('announcements')}
          className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-extrabold ${
            activeTab === 'announcements'
              ? 'bg-navy text-white'
              : 'text-dull-gray'
          }`}
        >
          <Megaphone className="h-3.5 w-3.5" />
          <span>Anuncios</span>
        </button>
      </div>

      {/* TAB 1: BOOKINGS MANAGEMENT */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="scrapbook-card space-y-2.5 p-3">
            <div>
              <span className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-dull-gray">
                Filtrar por tipo
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Todos'],
                    ['show_evento', 'Eventos'],
                    ['clase_baile', 'Clases'],
                    ['audicion', 'Audiciones'],
                    ['colaboracion', 'Collabs'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTypeFilter(val)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      typeFilter === val
                        ? 'border-navy bg-navy text-white'
                        : 'border-navy/25 bg-light-gray text-navy'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-dull-gray">
                Filtrar por estado
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Todos'],
                    ['pendiente', 'Pendientes'],
                    ['aprobada', 'Aprobadas'],
                    ['rechazada', 'Rechazadas'],
                    ['completada', 'Completadas'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStatusFilter(val)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      statusFilter === val
                        ? 'border-vibrant-pink bg-vibrant-pink text-white'
                        : 'border-navy/25 bg-light-gray text-navy'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-dull-gray/50 bg-white p-6 text-center text-xs font-semibold text-dull-gray">
              No hay solicitudes que coincidan con estos filtros.
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredBookings.map((booking) => {
                const typeMeta = BOOKING_TYPE_META[booking.booking_type];
                const statusMeta = BOOKING_STATUS_META[booking.status];
                const isSaving = savingBookingId === booking.id;

                return (
                  <motion.article
                    key={booking.id}
                    layout
                    className="scrapbook-card space-y-3 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${typeMeta.bg}`}
                          >
                            {typeMeta.shortLabel}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-black text-navy">
                          {booking.client_name}
                        </h3>
                        <p className="text-[11px] font-semibold text-electric-blue">
                          {booking.client_contact}
                        </p>
                      </div>

                      <span className="font-sporty text-[11px] font-bold text-dull-gray">
                        #{booking.id.slice(0, 6).toUpperCase()}
                      </span>
                    </div>

                    <p className="rounded-xl bg-light-gray p-2.5 text-xs leading-relaxed text-navy">
                      {booking.song_or_details}
                    </p>

                    <div className="flex flex-wrap gap-3 text-[11px] text-dull-blue">
                      {booking.event_date && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-vibrant-pink" />
                          {booking.event_date}
                          {booking.event_time ? ` • ${booking.event_time}` : ''}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-warm-orange" />
                        {booking.location}
                      </span>
                    </div>

                    {booking.audition_video_url && (
                      <a
                        href={booking.audition_video_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block break-all text-xs font-extrabold text-electric-blue underline"
                      >
                        🎬 Abrir video de audición →
                      </a>
                    )}

                    {/* Admin Notes */}
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-navy">
                        Notas internas / Mensaje para el solicitante:
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={notesDraft[booking.id] ?? ''}
                          onChange={(e) =>
                            setNotesDraft((prev) => ({
                              ...prev,
                              [booking.id]: e.target.value,
                            }))
                          }
                          placeholder="Ej. Audición presencial el sábado en Maturín"
                          className="flex-1 rounded-xl border border-navy/30 bg-white px-2.5 py-1.5 text-xs text-navy outline-none focus:border-vibrant-pink"
                        />
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() =>
                            updateBooking(booking.id, {
                              admin_notes: notesDraft[booking.id] ?? '',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-xl border-2 border-navy bg-light-gray px-2.5 py-1.5 text-[11px] font-extrabold text-navy"
                        >
                          {isSaving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Save className="h-3.5 w-3.5" />
                          )}
                          <span>Nota</span>
                        </button>
                      </div>
                    </div>

                    {/* Status Action Buttons */}
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          updateBooking(booking.id, {
                            status: 'aprobada',
                            admin_notes: notesDraft[booking.id] ?? '',
                          })
                        }
                        className="flex items-center justify-center gap-1 rounded-xl border border-emerald-600 bg-emerald-50 py-1.5 text-[11px] font-extrabold text-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Aprobar</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          updateBooking(booking.id, {
                            status: 'rechazada',
                            admin_notes: notesDraft[booking.id] ?? '',
                          })
                        }
                        className="flex items-center justify-center gap-1 rounded-xl border border-rose-500 bg-rose-50 py-1.5 text-[11px] font-extrabold text-rose-700"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Rechazar</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          updateBooking(booking.id, {
                            status: 'completada',
                            admin_notes: notesDraft[booking.id] ?? '',
                          })
                        }
                        className="flex items-center justify-center gap-1 rounded-xl border border-electric-blue bg-electric-blue/10 py-1.5 text-[11px] font-extrabold text-electric-blue"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Completar</span>
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEMBERS & IKI MANAGEMENT */}
      {activeTab === 'members' && (
        <div className="space-y-4">
          {members.map((member) => {
            const variant = (((member.display_order - 1) % 5) + 1) as IkiVariant;
            const isSaving = savingMemberId === member.id;
            return (
              <div key={member.id} className="scrapbook-card space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <IkiMascot
                    variant={variant}
                    versionName={member.iki_version_name}
                    accentColor={member.accent_color}
                    avatarUrl={member.avatar_url}
                    size="sm"
                    showPlaceholderBadge={false}
                  />
                  <div>
                    <span className="rounded-full bg-navy px-2 py-0.5 font-sporty text-[10px] font-bold uppercase text-pinky">
                      Integrante #{member.display_order}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-black text-navy">
                      {member.stage_name}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-navy">
                      Nombre artístico
                    </label>
                    <input
                      type="text"
                      value={member.stage_name}
                      onChange={(e) =>
                        handleMemberField(member.id, 'stage_name', e.target.value)
                      }
                      className="w-full rounded-xl border border-navy/30 bg-light-gray px-2.5 py-1.5 text-xs text-navy"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-navy">
                      Versión de Iki
                    </label>
                    <input
                      type="text"
                      value={member.iki_version_name}
                      onChange={(e) =>
                        handleMemberField(
                          member.id,
                          'iki_version_name',
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-navy/30 bg-light-gray px-2.5 py-1.5 text-xs text-navy"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="mb-1 block text-[11px] font-bold text-navy">
                      Especialidad / Rol
                    </label>
                    <input
                      type="text"
                      value={member.specialty}
                      onChange={(e) =>
                        handleMemberField(member.id, 'specialty', e.target.value)
                      }
                      className="w-full rounded-xl border border-navy/30 bg-light-gray px-2.5 py-1.5 text-xs text-navy"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-navy">
                      Color
                    </label>
                    <input
                      type="color"
                      value={member.accent_color}
                      onChange={(e) =>
                        handleMemberField(
                          member.id,
                          'accent_color',
                          e.target.value
                        )
                      }
                      className="h-8 w-full cursor-pointer rounded-xl border border-navy/30 bg-white p-0.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-navy">
                    URL Avatar oficial de Iki (opcional)
                  </label>
                  <input
                    type="url"
                    value={member.avatar_url ?? ''}
                    onChange={(e) =>
                      handleMemberField(member.id, 'avatar_url', e.target.value)
                    }
                    placeholder="https://... (dejar vacío para usar SVG Iki)"
                    className="w-full rounded-xl border border-navy/30 bg-light-gray px-2.5 py-1.5 text-xs text-navy"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-navy">
                    Biografía
                  </label>
                  <textarea
                    rows={2}
                    value={member.bio}
                    onChange={(e) =>
                      handleMemberField(member.id, 'bio', e.target.value)
                    }
                    className="w-full rounded-xl border border-navy/30 bg-light-gray px-2.5 py-1.5 text-xs text-navy"
                  />
                </div>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => saveMember(member)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-navy bg-navy py-2 text-xs font-extrabold text-white"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 text-pinky" />
                  )}
                  <span>Guardar cambios de {member.stage_name}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: ANNOUNCEMENTS MANAGEMENT */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          <form
            onSubmit={createAnnouncement}
            className="scrapbook-card space-y-3 p-4"
          >
            <h3 className="flex items-center gap-1.5 font-display text-sm font-black text-navy">
              <Sparkles className="h-4 w-4 text-vibrant-pink" />
              Publicar nuevo anuncio
            </h3>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ej. ¡Audiciones Presenciales este Sábado!"
              className="w-full rounded-xl border border-navy/30 bg-light-gray px-3 py-2 text-xs text-navy"
            />
            <textarea
              rows={2}
              required
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Detalles de fecha, lugar en Maturín y requisitos..."
              className="w-full rounded-xl border border-navy/30 bg-light-gray px-3 py-2 text-xs text-navy"
            />
            <button
              type="submit"
              disabled={creatingAnnouncement}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-navy bg-vibrant-pink py-2.5 text-xs font-extrabold text-white"
            >
              {creatingAnnouncement ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="h-4 w-4" />
              )}
              <span>Publicar anuncio en Inicio</span>
            </button>
          </form>

          <div className="space-y-3">
            {announcements.map((item) => (
              <div key={item.id} className="scrapbook-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.is_active
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-light-gray text-dull-gray'
                      }`}
                    >
                      {item.is_active ? 'Activo en Inicio' : 'Pausado'}
                    </span>
                    <h4 className="mt-1 font-display text-sm font-black text-navy">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs text-dull-blue">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleAnnouncement(item)}
                    className="shrink-0 rounded-xl border-2 border-navy bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-navy"
                  >
                    {item.is_active ? 'Pausar' : 'Activar'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
