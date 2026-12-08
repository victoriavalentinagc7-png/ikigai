'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarPlus,
  ClipboardList,
  Home,
  MapPin,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { SparkleIcon } from '@/components/ui/ScrapbookDecorations';

interface MobileShellProps {
  children: React.ReactNode;
}

export function MobileShell({ children }: MobileShellProps) {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) return;

    const supabase = createClient();

    async function loadSessionRole() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setIsLoggedIn(false);
        setIsAdmin(false);
        return;
      }

      setIsLoggedIn(true);
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      setIsAdmin(profile?.role === 'admin');
    }

    loadSessionRole();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadSessionRole();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const navItems = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/agendar', label: 'Agendar', icon: CalendarPlus },
    { href: '/mis-citas', label: 'Mis Citas', icon: ClipboardList },
    isAdmin
      ? { href: '/admin', label: 'Admin', icon: ShieldCheck }
      : {
          href: isLoggedIn ? '/mis-citas' : '/auth',
          label: isLoggedIn ? 'Perfil' : 'Entrar',
          icon: UserCircle2,
        },
  ];

  return (
    <div className="min-h-screen bg-light-gray bg-dots-light bg-dots-md md:py-6">
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-light-gray shadow-2xl md:min-h-[840px] md:overflow-hidden md:rounded-[36px] md:border-4 md:border-navy">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 border-b-2 border-navy/15 bg-white/90 px-4 py-3 backdrop-blur-md pt-safe">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border-2 border-navy bg-navy text-white shadow-xs">
                <span className="font-display text-sm font-black tracking-wider">
                  IK
                </span>
                <SparkleIcon
                  className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5"
                  color="#FF4D8D"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-lg font-extrabold tracking-tight text-navy">
                    IKIGAI
                  </span>
                  <span className="rounded-full bg-pinky/30 px-2 py-0.5 font-sporty text-[10px] font-bold uppercase tracking-wider text-navy">
                    K-POP CREW
                  </span>
                </div>
                <p className="flex items-center gap-1 text-[11px] font-medium text-dull-gray">
                  <MapPin className="h-3 w-3 text-vibrant-pink" />
                  <span>Maturín, Monagas</span>
                </p>
              </div>
            </Link>

            <Link
              href={isAdmin ? '/admin' : '/agendar?tipo=audicion'}
              className="inline-flex items-center gap-1 rounded-full border-2 border-navy bg-pinky px-3 py-1.5 font-display text-xs font-bold text-navy shadow-sticker transition-transform active:translate-y-0.5"
            >
              <span>{isAdmin ? 'Panel Admin' : 'Audicionar'}</span>
            </Link>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pb-28 pt-4">{children}</main>

        {/* Native-style Bottom Navigation Bar */}
        <nav
          aria-label="Navegación principal"
          className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t-2 border-navy bg-white/95 px-3 pt-2 backdrop-blur-md pb-safe md:rounded-b-[32px]"
        >
          <ul className="grid grid-cols-4 gap-1">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href) &&
                    !(item.label === 'Perfil' && pathname === '/mis-citas' && idx === 3);

              return (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    className={`relative flex flex-col items-center justify-center rounded-2xl py-1.5 transition-colors ${
                      active
                        ? 'text-navy'
                        : 'text-dull-gray hover:text-dull-blue'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ikigai-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-2xl border-2 border-navy bg-pinky/35"
                      />
                    )}
                    <Icon
                      className={`h-5 w-5 ${
                        active ? 'stroke-[2.4] text-vibrant-pink' : 'stroke-[1.9]'
                      }`}
                    />
                    <span className="mt-0.5 text-[11px] font-bold">
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
