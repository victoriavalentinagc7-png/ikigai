-- ============================================================================
-- IKIGAI K-Pop Dance Crew (Maturín, Monagas, Venezuela)
-- Script SQL completo para Supabase (Tablas, Triggers, RLS y Datos Iniciales)
-- ============================================================================

-- Extensión para UUIDs y esquema privado para funciones SECURITY DEFINER
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

-- ============================================================================
-- 1. TABLA: profiles
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT phone_ve_format CHECK (
    phone = '' OR phone IS NULL OR phone ~ '^\+58[0-9\s\-]{7,15}$'
  )
);

-- Función auxiliar en esquema privado para verificar rol admin sin recursión en RLS
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated, service_role;

-- Trigger: crear perfil automáticamente al registrarse un usuario en auth.users
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_phone TEXT;
  v_role TEXT;
BEGIN
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
  v_phone := COALESCE(NEW.raw_user_meta_data->>'phone', '');

  IF v_phone <> '' AND v_phone !~ '^\+58[0-9\s\-]{7,15}$' THEN
    v_phone := '';
  END IF;

  v_role := CASE
    WHEN lower(COALESCE(NEW.email, '')) = 'victoriavalentinagc7@gmail.com' THEN 'admin'
    ELSE 'user'
  END;

  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (NEW.id, v_full_name, v_phone, v_role)
  ON CONFLICT (id) DO UPDATE
    SET role = CASE
      WHEN EXCLUDED.role = 'admin' THEN 'admin'
      ELSE public.profiles.role
    END;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION private.handle_new_user();

-- Trigger de seguridad: evitar que un usuario común escale su propio rol a 'admin'
CREATE OR REPLACE FUNCTION private.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT private.is_admin() THEN
      RAISE EXCEPTION 'Solo un administrador puede modificar el rol de usuario.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.prevent_role_escalation() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;
CREATE TRIGGER protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION private.prevent_role_escalation();

-- ============================================================================
-- 2. TABLA: members (Las 5 Integrantes de IKIGAI + Versiones de Iki)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  bio TEXT NOT NULL,
  iki_version_name TEXT NOT NULL,
  avatar_url TEXT DEFAULT '',
  accent_color TEXT NOT NULL DEFAULT '#FF4D8D',
  display_order INTEGER NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.members (stage_name, specialty, bio, iki_version_name, avatar_url, accent_color, display_order)
VALUES
  (
    'Sora',
    'Líder & Main Dancer',
    'Coreógrafa principal de IKIGAI en Maturín. Especialista en sincronización grupal, boy groups y transiciones de alto impacto.',
    'Iki Starlight',
    '',
    '#FF4D8D',
    1
  ),
  (
    'Hana',
    'Lead Dancer & Girl Crush',
    'Energía explosiva en escenario y expresión facial. Encargada de los conceptos Girl Crush y workshops de fin de semana en Monagas.',
    'Iki Velvet',
    '',
    '#3A86FF',
    2
  ),
  (
    'Mina',
    'Center & Visual Performance',
    'Dominio de estilos K-pop elegantes, Tutting y formations. Cuida cada detalle escénico y vestuario del crew.',
    'Iki Peach',
    '',
    '#FF8A5B',
    3
  ),
  (
    'Yuna',
    'Hip-Hop & Freestyle',
    'Base urbana y footwork veloz. Aporta potencia en remixes, cyphers y colaboraciones con academias locales.',
    'Iki Cyber',
    '',
    '#F48FB1',
    4
  ),
  (
    'Nari',
    'Maknae & Stage Presence',
    'Frescura, versatilidad y ritmo en cada cover. Conecta con el público juvenil de Maturín en eventos y redes sociales.',
    'Iki Bubble',
    '',
    '#415A77',
    5
  )
ON CONFLICT (display_order) DO NOTHING;

-- ============================================================================
-- 3. TABLA: bookings (Solicitudes de Citas, Shows, Clases y Audiciones)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_contact TEXT NOT NULL,
  booking_type TEXT NOT NULL CHECK (
    booking_type IN ('show_evento', 'clase_baile', 'colaboracion', 'audicion')
  ),
  event_date DATE,
  event_time TEXT,
  location TEXT NOT NULL DEFAULT 'Maturín, Monagas',
  song_or_details TEXT NOT NULL,
  audition_video_url TEXT,
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (
    status IN ('pendiente', 'aprobada', 'rechazada', 'completada')
  ),
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_type ON public.bookings(booking_type);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at DESC);

-- ============================================================================
-- 4. TABLA: announcements (Noticias y Estado de Audiciones)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.announcements (title, description, is_active)
SELECT
  '¡Audiciones Abiertas IKIGAI 2026 — Maturín!',
  '¿Amas el K-pop y quieres bailar en tarima con nosotras? Envía tu video cover o inscríbete para nuestra sesión presencial en Maturín, Monagas.',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM public.announcements);

-- ============================================================================
-- 5. POLÍTICAS RLS (Row Level Security)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- ---- POLICIES: profiles ----
DROP POLICY IF EXISTS "Users can view own profile or admin all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin all"
  ON public.profiles FOR SELECT
  USING ((select auth.uid()) = id OR private.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK ((select auth.uid()) = id AND role = 'user');

DROP POLICY IF EXISTS "Users can update own profile or admin all" ON public.profiles;
CREATE POLICY "Users can update own profile or admin all"
  ON public.profiles FOR UPDATE
  USING ((select auth.uid()) = id OR private.is_admin())
  WITH CHECK ((select auth.uid()) = id OR private.is_admin());

-- ---- POLICIES: members ----
DROP POLICY IF EXISTS "Members are publicly readable" ON public.members;
CREATE POLICY "Members are publicly readable"
  ON public.members FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can insert members" ON public.members;
CREATE POLICY "Admins can insert members"
  ON public.members FOR INSERT
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can update members" ON public.members;
CREATE POLICY "Admins can update members"
  ON public.members FOR UPDATE
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can delete members" ON public.members;
CREATE POLICY "Admins can delete members"
  ON public.members FOR DELETE
  USING (private.is_admin());

-- ---- POLICIES: bookings ----
DROP POLICY IF EXISTS "Users can view own bookings or admin all" ON public.bookings;
CREATE POLICY "Users can view own bookings or admin all"
  ON public.bookings FOR SELECT
  USING ((select auth.uid()) = user_id OR private.is_admin());

DROP POLICY IF EXISTS "Anyone or logged user can create booking" ON public.bookings;
CREATE POLICY "Anyone or logged user can create booking"
  ON public.bookings FOR INSERT
  WITH CHECK (
    (user_id IS NULL OR user_id = (select auth.uid()))
    AND status = 'pendiente'
  );

DROP POLICY IF EXISTS "Admins can update any booking" ON public.bookings;
CREATE POLICY "Admins can update any booking"
  ON public.bookings FOR UPDATE
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can delete any booking" ON public.bookings;
CREATE POLICY "Admins can delete any booking"
  ON public.bookings FOR DELETE
  USING (private.is_admin());

-- ---- POLICIES: announcements ----
DROP POLICY IF EXISTS "Active announcements are publicly readable" ON public.announcements;
CREATE POLICY "Active announcements are publicly readable"
  ON public.announcements FOR SELECT
  USING (is_active = TRUE OR private.is_admin());

DROP POLICY IF EXISTS "Admins can insert announcements" ON public.announcements;
CREATE POLICY "Admins can insert announcements"
  ON public.announcements FOR INSERT
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can update announcements" ON public.announcements;
CREATE POLICY "Admins can update announcements"
  ON public.announcements FOR UPDATE
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can delete announcements" ON public.announcements;
CREATE POLICY "Admins can delete announcements"
  ON public.announcements FOR DELETE
  USING (private.is_admin());

-- ============================================================================
-- 6. REALTIME PARA BOOKINGS (Actualización en tiempo real en "Mis Citas")
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'bookings'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
  END IF;
END $$;
