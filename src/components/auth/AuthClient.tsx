'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Loader2,
  Lock,
  LogIn,
  Mail,
  Phone,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { IkiMascot } from '@/components/iki/IkiMascot';
import { SparkleIcon } from '@/components/ui/ScrapbookDecorations';

export function AuthClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/mis-citas';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+58 ');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) {
      setErrorMsg(
        'Falta configurar NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.'
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.push(nextPath);
        router.refresh();
      } else {
        const normalizedPhone = phone.trim();
        const phoneRegex = /^\+58[0-9\s\-]{7,15}$/;
        if (normalizedPhone && !phoneRegex.test(normalizedPhone)) {
          throw new Error(
            'Ingresa un teléfono de Venezuela válido, ej: +58 412-1234567'
          );
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: normalizedPhone,
            },
          },
        });
        if (error) throw error;

        if (data.session) {
          router.push(nextPath);
          router.refresh();
        } else {
          setInfoMsg(
            '¡Cuenta creada! Revisa tu correo electrónico para confirmar tu registro y luego inicia sesión.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Ocurrió un error al autenticar.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center text-center">
        <IkiMascot
          variant={1}
          versionName="Iki Welcome"
          size="sm"
          showPlaceholderBadge={false}
        />
        <span className="mt-2 font-script text-2xl text-vibrant-pink">
          IKIGAI Access
        </span>
        <h1 className="font-display text-2xl font-black text-navy">
          {mode === 'login' ? 'Inicia Sesión' : 'Únete a IKIGAI'}
        </h1>
        <p className="mt-1 text-xs text-dull-blue">
          Consulta el estado en tiempo real de tus citas, clases y audiciones.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 rounded-2xl border-2 border-navy bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-colors ${
            mode === 'login'
              ? 'bg-navy text-white'
              : 'text-dull-gray hover:text-navy'
          }`}
        >
          <LogIn className="h-4 w-4" />
          <span>Entrar</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-colors ${
            mode === 'register'
              ? 'bg-vibrant-pink text-white'
              : 'text-dull-gray hover:text-navy'
          }`}
        >
          <UserPlus className="h-4 w-4" />
          <span>Registrarme</span>
        </button>
      </div>

      <motion.form
        key={mode}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="scrapbook-card relative space-y-3.5 p-4"
      >
        <SparkleIcon
          className="absolute -right-2 -top-2 h-5 w-5"
          color="#3A86FF"
        />

        {mode === 'register' && (
          <>
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
                <User className="h-3.5 w-3.5 text-vibrant-pink" />
                Nombre completo *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Camila Rodríguez"
                className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
                <Phone className="h-3.5 w-3.5 text-electric-blue" />
                Teléfono Venezuela (+58) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+58 412-1234567"
                className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
              />
            </div>
          </>
        )}

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
            <Mail className="h-3.5 w-3.5 text-vibrant-pink" />
            Correo electrónico *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-bold text-navy">
            <Lock className="h-3.5 w-3.5 text-dull-blue" />
            Contraseña *
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className="w-full rounded-xl border-2 border-navy/25 bg-light-gray px-3 py-2.5 text-sm text-navy outline-none focus:border-vibrant-pink focus:bg-white"
          />
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-400 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="rounded-xl border border-emerald-400 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            {infoMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-navy bg-navy px-4 py-3 font-display text-sm font-black text-white shadow-sticker-pink transition-transform active:translate-y-0.5 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Procesando...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-pinky" />
              <span>
                {mode === 'login' ? 'Entrar a mi cuenta' : 'Crear cuenta IKIGAI'}
              </span>
            </>
          )}
        </button>
      </motion.form>
    </div>
  );
}
