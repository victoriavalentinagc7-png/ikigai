# IKIGAI — K-Pop Dance Crew (Maturín, Monagas, Venezuela)

Aplicación Web Móvil (**Mobile-First PWA**) construida con **Next.js 14+ (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **p5.js** y **Supabase**.

## Configuración Rápida

1. **Base de datos Supabase**
   - Abre el **SQL Editor** de tu proyecto Supabase (`https://ilmvxcychisfaawtkdui.supabase.co`).
   - Copia y ejecuta todo el contenido de [`supabase/schema.sql`](./supabase/schema.sql).

2. **Variables de entorno**
   - Edita `.env.local` y reemplaza `[INSERTAR_ANON_KEY]` por tu clave `anon` pública de Supabase:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://ilmvxcychisfaawtkdui.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
     ```

3. **Instalar y ejecutar**
   ```bash
   npm install
   npm run dev
   ```

4. **Crear primera administradora**
   - Regístrate en `/auth`.
   - En el SQL Editor de Supabase ejecuta:
     ```sql
     UPDATE public.profiles SET role = 'admin' WHERE id = 'TU_UUID_DE_USUARIO';
     ```

## Despliegue en Vercel
Conecta el repositorio en Vercel y agrega `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en Environment Variables.
