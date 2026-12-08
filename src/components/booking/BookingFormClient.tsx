'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Film,
  Loader2,
  MapPin,
  MessageCircle,
  Music,
  PartyPopper,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getSupabaseConfig } from '@/lib/supabase/config';
import {
  BOOKING_TYPE_META,
  type Booking,
  type BookingType,
} from '@/types/database';
import {
  DotsCluster,
  PaperClipDeco,
  SparkleIcon,
  WashiTape,
} from '@/components/ui/ScrapbookDecorations';

const TABS: {
  type: BookingType;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: 'show_evento',
    label: 'Show / Evento',
    desc: 'Shows en vivo en Maturín y Monagas',
    icon: PartyPopper,
  },
  {
    type: 'clase_baile',
    label: 'Clase / Workshop',
    desc: 'Aprende tu coreografía K-pop favorita',
    icon: Music,
  },
  {
    type: 'audicion',
    label: 'Audición',
    desc: 'Postúlate para unirte a IKIGAI',
    icon: Film,
  },
  {
    type: 'colaboracion',
    label: 'Colaboración',
    desc: 'Dance covers, reels o proyectos',
    icon: Users,
  },
];

const IKIGAI_WHATSAPP_NUMBER = '584120000000'; // Reemplazar con número oficial del crew

export function BookingFormClient() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('tipo') as BookingType | null;
  const validInitial: BookingType =
    initialParam &&
    ['show_evento', 'clase_baile', 'colaboracion', 'audicion'].includes(
      initialParam
    )
      ? initialParam
      : 'show_evento';

  const [bookingType, setBookingType] = useState<BookingType>(validInitial);
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [location, setLocation] = useState('Maturín, Monagas');
  const [eventCategory, setEventCategory] = useState('Festival / Evento Cultural');
  const [danceLevel, setDanceLevel] = useState('Básico / Principiante');
  const [auditionAge, setAuditionAge] = useState('');
  const [auditionExperience, setAuditionExperience] = useState('');
  const [auditionAvailability, setAuditionAvailability] = useState(
    'Fines de semana (tardes)'
  );
  const [auditionVideoUrl, setAuditionVideoUrl] = useState('');
  const [songOrDetails, setSongOrDetails] = useState('');

  const [userId, setUserId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (
      initialParam &&
      ['show_evento', 'clase_baile', 'colaboracion', 'audicion'].includes(
        initialParam
      )
    ) {
      setBookingType(initialParam);
    }
  }, [initialParam]);

  useEffect(() => {
    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) return;

    const supabase = createClient();
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', user.id)
        .maybeSingle();

      if (profile?.full_name) setClientName(profile.full_name);
      if (profile?.phone) setClientContact(profile.phone);
      else if (user.email) setClientContact(user.email);
    }
    loadUser();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) {
      setErrorMsg(
        'Falta configurar NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local para guardar solicitudes.'
      );
      return;
    }

    if (!clientName.trim() || !clientContact.trim()) {
      setErrorMsg('Por favor ingresa tu nombre y contacto (WhatsApp o correo).');
      return;
    }

    if (bookingType === 'audicion' && !auditionVideoUrl.trim()) {
      setErrorMsg(
        'Para audicionar debes incluir el enlace a tu video de práctica (YouTube, Drive o TikTok).'
      );
      return;
    }

    // Compose rich song_or_details string based on selected booking tab
    let compiledDetails = songOrDetails.trim();
    if (bookingType === 'show_evento') {
      compiledDetails = `Tipo de evento: ${eventCategory}. ${compiledDetails || 'Show K-pop grupal IKIGAI.'}`;
    } else if (bookingType === 'clase_baile') {
      compiledDetails = `Nivel: ${danceLevel}. Canción / detalles: ${compiledDetails || 'Por definir con el grupo.'}`;
    } else if (bookingType === 'audicion') {
      compiledDetails = `Edad: ${auditionAge || 'N/A'} | Experiencia: ${
        auditionExperience || 'N/A'
      } | Disponibilidad: ${auditionAvailability}. ${compiledDetails}`;
    }

    if (!compiledDetails) {
      setErrorMsg('Por favor agrega los detalles de tu solicitud.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const payload = {
        user_id: userId,
        client_name: clientName.trim(),
        client_contact: clientContact.trim(),
        booking_type: bookingType,
        event_date: eventDate || null,
        event_time:
          bookingType === 'audicion'
            ? auditionAvailability
            : eventTime.trim() || null,
        location: location.trim() || 'Maturín, Monagas',
        song_or_details: compiledDetails,
        audition_video_url:
          bookingType === 'audicion' ? auditionVideoUrl.trim() : null,
        status: 'pendiente' as const,
      };

      const { data, error } = await supabase
        .from('bookings')
        .insert(payload)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      setConfirmedBooking(data as Booking);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No pudimos guardar tu solicitud. Verifica tus datos o la conexión.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  }

  function buildWhatsAppUrl(booking: Booking) {
    const typeLabel = BOOKING_TYPE_META[booking.booking_type].label;
    const shortCode = booking.id.slice(0, 8).toUpperCase();
    const lines = [
      `✨ *COMPROBANTE IKIGAI CREW (MATURÍN)* ✨`,
      `🎫 Ticket: #IKI-${shortCode}`,
      `📌 Tipo: ${typeLabel}`,
      `👤 Nombre: ${booking.client_name}`,
      `📱 Contacto: ${booking.client_contact}`,
      booking.event_date ? `📅 Fecha: ${booking.event_date}` : null,
      booking.event_time ? `⏰ Horario: ${booking.event_time}` : null,
      `📍 Lugar: ${booking.location}`,
      `📝 Detalles: ${booking.song_or_details}`,
      booking.audition_video_url
        ? `🎬 Video Audición: ${booking.audition_video_url}`
        : null,
      `⏳ Estado: Pendiente de confirmación`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${IKIGAI_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines
    )}`;
  }

  if (confirmedBooking) {
    const shortCode = confirmedBooking.id.slice(0, 8).toUpperCase();
    const meta = BOOKING_TYPE_META[confirmedBooking.booking_type];

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-4"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-navy bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            ¡Solicitud enviada con éxito!
          </span>
          <h1 className="mt-2 font-display text-2xl font-black text-navy">
            Tu Ticket Digital IKIGAI
          </h1>
          <p className="text-xs text-dull-gray">
            Guarda este comprobante o envíalo por WhatsApp para agilizar tu
            confirmación.
          </p>
        </div>

        {/* K-pop Digital Ticket Card */}
        <div className="scrapbook-card relative overflow-visible bg-white p-5">
          <WashiTape className="absolute -top-2.5 left-6" color="bg-pinky/85" />
          <PaperClipDeco
            className="pointer-events-none absolute -top-3 right-5 h-9 w-6"
            color="#3A86FF"
          />

          <div className="flex items-center justify-between border-b-2 border-dashed border-washed-blue pb-3">
            <div>
              <p className="font-script text-xl text-vibrant-pink">
                IKIGAI Official Pass
              </p>
              <p className="font-sporty text-lg font-bold tracking-wider text-navy">
                #IKI-{shortCode}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-navy bg-navy text-pinky">
              <Ticket className="h-6 w-6" />
            </div>
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-dull-gray">Motivo:</span>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-bold ${meta.bg}`}
              >
                {meta.shortLabel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-dull-gray">Solicitante:</span>
              <span className="font-bold text-navy">
                {confirmedBooking.client_name}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-dull-gray">Contacto:</span>
              <span className="font-bold text-navy">
                {confirmedBooking.client_contact}
              </span>
            </div>
            {confirmedBooking.event_date && (
              <div className="flex items-center justify-between">
                <span className="font-semibold text-dull-gray">Fecha:</span>
                <span className="font-bold text-navy">
                  {confirmedBooking.event_date}
                </span>
              </div>
            )}
            {confirmedBooking.event_time && (
              <div className="flex items-center justify-between">
                <span className="font-semibold text-dull-gray">Horario:</span>
                <span className="font-bold text-navy">
                  {confirmedBooking.event_time}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="font-semibold text-dull-gray">Ubicación:</span>
              <span className="font-bold text-navy">
                {confirmedBooking.location}
              </span>
            </div>

            <div className="rounded-2xl border border-washed-blue bg-light-gray p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-dull-gray">
                Detalles registrados
              </p>
              <p className="mt-1 text-xs leading-relaxed text-navy">
                {confirmedBooking.song_or_details}
              </p>
              {confirmedBooking.audition_video_url && (
                <a
                  href={confirmedBooking.audition_video_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-block break-all text-[11px] font-bold text-electric-blue underline"
                >
                  {confirmedBooking.audition_video_url}
                </a>
              )}
            </div>
          </div>

          {/* K-pop Ticket Barcode */}
          <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-washed-blue pt-3">
            <div className="flex h-7 items-end gap-0.5" aria-hidden="true">
              {[2, 4, 1, 3, 2, 5, 1, 2, 4, 2, 1, 3, 2, 4, 1, 2].map((w, i) => (
                <span
                  key={i}
                  className="inline-block h-full bg-navy"
                  style={{ width: `${w * 2}px`, opacity: i % 3 === 0 ? 0.9 : 0.65 }}
                />
              ))}
            </div>
            <span className="font-sporty text-[11px] font-bold uppercase tracking-widest text-dull-gray">
              MATURÍN • VZLA
            </span>
          </div>
        </div>

        {/* WhatsApp & Navigation actions */}
        <div className="space-y-2.5">
          <a
            href={buildWhatsAppUrl(confirmedBooking)}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-navy bg-emerald-500 px-4 py-3 font-display text-sm font-extrabold text-white shadow-sticker transition-transform active:translate-y-0.5"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Enviar comprobante por WhatsApp</span>
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/mis-citas"
              className="flex items-center justify-center rounded-2xl border-2 border-navy bg-pinky/40 px-3 py-2.5 text-xs font-extrabold text-navy"
            >
              Ver Mis Citas
            </Link>
            <button
              type="button"
              onClick={() => {
                setConfirmedBooking(null);
                setSongOrDetails('');
                setAuditionVideoUrl('');
              }}
              className="rounded-2xl border-2 border-navy bg-white px-3 py-2.5 text-xs font-extrabold text-navy"
            >
              Nueva solicitud
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="relative">
        <SparkleIcon
          className="absolute right-1 top-0 h-6 w-6"
          color="#FF4D8D"
        />
        <span className="font-script text-2xl text-vibrant-pink">
          Booking & Auditions
        </span>
        <h1 className="font-display text-2xl font-black text-navy">
          Agendar a IKIGAI
        </h1>
        <p className="mt-1 text-xs text-dull-blue">
          Elige el tipo de solicitud y coordina directo con nuestro crew en
          Maturín, Monagas.
        </p>
      </div>

      {/* Visual Tab Selector */}
      <div className="grid grid-cols-2 gap-2.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = bookingType === tab.type;
          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => setBookingType(tab.type)}
              className={`relative rounded-2xl border-2 p-3 text-left transition-all ${
                active
                  ? 'border-navy bg-navy text-white shadow-sticker-pink'
                  : 'border-navy/25 bg-white text-navy hover:border-navy'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon
                  className={`h-5 w-5 ${
                    active ? 'text-pinky' : 'text-vibrant-pink'
                  }`}
                />
                {active && (
                  <Sparkles className="h-4 w-4 text-warm-orange" />
                )}
              </div>
              <p className="mt-2 font-display text-xs font-extrabold">
                {tab.label}
              </p>
              <p
                className={`mt-0.5 text-[10px] leading-tight ${
                  active ? 'text-washed-blue' : 'text-dull-gray'
                }`}
              >
                {tab.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Smart Form */}
      <form
        onSubmit={handleSubmit}
        className="scrapbook-card relative space-y-4 p-4"
      >
        <DotsCluster
          className="pointer-events-none absolute right-3 top-3 h-6 w-10 opacity-40"
          color="#F48FB1"
        />

        {!userId && (
          <div className="rounded-2xl border border-electric-blue/35 bg-electric-blue/10 p-2.5 text-[11px] text-navy">
            💡{' '}
            <Link href="/auth?next=/agendar" className="font-bold underline">
              Inicia sesión
            </Link>{' '}
            antes de enviar si deseas hacer seguimiento en tiempo real desde{' '}
            <strong>Mis Citas</strong>.
          </div>
        )}

        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-navy">
              Tu nombre completo *
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Ej. Valeria Mendoza"
              className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-navy">
              Contacto (WhatsApp +58 o Correo) *
            </label>
            <input
              type="text"
              required
              value={clientContact}
              onChange={(e) => setClientContact(e.target.value)}
              placeholder="Ej. +58 412-1234567"
              className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
            />
          </div>
        </div>

        {/* Dynamic Fields per Booking Type */}
        <AnimatePresence mode="wait">
          <motion.div
            key={bookingType}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-3"
          >
            {bookingType === 'show_evento' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-bold text-navy">
                    Tipo de evento
                  </label>
                  <select
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value)}
                    className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                  >
                    <option>Festival / Evento Cultural</option>
                    <option>Fiesta / Cumpleaños / XV Años</option>
                    <option>Evento Universitario / Escolar</option>
                    <option>Centro Comercial / Activación</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
                      <Calendar className="h-3.5 w-3.5 text-vibrant-pink" />
                      Fecha *
                    </label>
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
                      <Clock className="h-3.5 w-3.5 text-electric-blue" />
                      Hora *
                    </label>
                    <input
                      type="time"
                      required
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                    />
                  </div>
                </div>
              </>
            )}

            {bookingType === 'clase_baile' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy">
                      Nivel de baile
                    </label>
                    <select
                      value={danceLevel}
                      onChange={(e) => setDanceLevel(e.target.value)}
                      className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                    >
                      <option>Básico / Principiante</option>
                      <option>Intermedio</option>
                      <option>Avanzado / Performance</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
                      <Calendar className="h-3.5 w-3.5 text-electric-blue" />
                      Fecha preferida *
                    </label>
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                    />
                  </div>
                </div>
              </>
            )}

            {bookingType === 'colaboracion' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-navy">
                    Fecha tentativa
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-navy">
                    Hora tentativa
                  </label>
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                  />
                </div>
              </div>
            )}

            {bookingType === 'audicion' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy">
                      Tu edad *
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={45}
                      required
                      value={auditionAge}
                      onChange={(e) => setAuditionAge(e.target.value)}
                      placeholder="Ej. 19"
                      className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy">
                      Disponibilidad horaria *
                    </label>
                    <select
                      value={auditionAvailability}
                      onChange={(e) => setAuditionAvailability(e.target.value)}
                      className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                    >
                      <option>Fines de semana (tardes)</option>
                      <option>Lunes a viernes (tardes)</option>
                      <option>Flexible / Todos los días</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-navy">
                    Experiencia en baile *
                  </label>
                  <input
                    type="text"
                    required
                    value={auditionExperience}
                    onChange={(e) => setAuditionExperience(e.target.value)}
                    placeholder="Ej. 2 años bailando K-pop covers y urbano"
                    className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
                    <Film className="h-3.5 w-3.5 text-vibrant-pink" />
                    Enlace a video de práctica (YouTube / Drive / TikTok) *
                  </label>
                  <input
                    type="url"
                    required
                    value={auditionVideoUrl}
                    onChange={(e) => setAuditionVideoUrl(e.target.value)}
                    placeholder="https://www.tiktok.com/... o https://drive.google.com/..."
                    className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
                <MapPin className="h-3.5 w-3.5 text-warm-orange" />
                Lugar (Maturín / Monagas)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Maturín, Monagas"
                className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-navy">
                {bookingType === 'clase_baile'
                  ? 'Canción K-pop deseada y notas *'
                  : bookingType === 'audicion'
                    ? '¿Por qué quieres ser parte de IKIGAI? (Opcional)'
                    : 'Canciones / Detalles del requerimiento *'}
              </label>
              <textarea
                rows={3}
                required={bookingType !== 'audicion'}
                value={songOrDetails}
                onChange={(e) => setSongOrDetails(e.target.value)}
                placeholder={
                  bookingType === 'clase_baile'
                    ? 'Ej. Quiero aprender el coro de aespa - Whiplash o Stray Kids - Chk Chk Boom'
                    : bookingType === 'audicion'
                      ? 'Cuéntanos qué grupos K-pop te inspiran y tu estilo favorito.'
                      : 'Indícanos duración del show, temática, canciones o requerimientos técnicos.'
                }
                className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {errorMsg && (
          <div className="rounded-xl border border-rose-400 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-navy bg-vibrant-pink px-4 py-3.5 font-display text-sm font-black text-white shadow-sticker transition-transform active:translate-y-0.5 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Enviando solicitud...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Enviar y generar ticket IKIGAI</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
