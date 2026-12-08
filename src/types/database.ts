export type UserRole = 'user' | 'admin';

export type BookingType =
  | 'show_evento'
  | 'clase_baile'
  | 'colaboracion'
  | 'audicion';

export type BookingStatus =
  | 'pendiente'
  | 'aprobada'
  | 'rechazada'
  | 'completada';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface Member {
  id: string;
  stage_name: string;
  specialty: string;
  bio: string;
  iki_version_name: string;
  avatar_url: string | null;
  accent_color: string;
  display_order: number;
  created_at?: string;
}

export interface Booking {
  id: string;
  user_id: string | null;
  client_name: string;
  client_contact: string;
  booking_type: BookingType;
  event_date: string | null;
  event_time: string | null;
  location: string;
  song_or_details: string;
  audition_video_url: string | null;
  status: BookingStatus;
  admin_notes: string | null;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

export const BOOKING_TYPE_META: Record<
  BookingType,
  { label: string; shortLabel: string; color: string; bg: string }
> = {
  show_evento: {
    label: 'Contratación / Show en Evento',
    shortLabel: 'Show / Evento',
    color: '#FF4D8D',
    bg: 'bg-vibrant-pink/10 text-vibrant-pink border-vibrant-pink/40',
  },
  clase_baile: {
    label: 'Clase de Baile / Workshop',
    shortLabel: 'Clase / Workshop',
    color: '#3A86FF',
    bg: 'bg-electric-blue/10 text-electric-blue border-electric-blue/40',
  },
  colaboracion: {
    label: 'Colaboración / Dance Cover',
    shortLabel: 'Colaboración',
    color: '#FF8A5B',
    bg: 'bg-warm-orange/15 text-warm-orange border-warm-orange/40',
  },
  audicion: {
    label: 'Audición para IKIGAI',
    shortLabel: 'Audición',
    color: '#1B263B',
    bg: 'bg-pinky/25 text-navy border-pinky',
  },
};

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  pendiente: {
    label: 'Pendiente',
    badgeClass: 'bg-warm-orange/15 text-warm-orange border-warm-orange/50',
  },
  aprobada: {
    label: 'Aprobada',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/40',
  },
  rechazada: {
    label: 'Rechazada',
    badgeClass: 'bg-rose-500/15 text-rose-700 border-rose-500/40',
  },
  completada: {
    label: 'Completada',
    badgeClass: 'bg-electric-blue/15 text-electric-blue border-electric-blue/40',
  },
};
