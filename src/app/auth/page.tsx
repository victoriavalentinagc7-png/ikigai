import React, { Suspense } from 'react';
import { AuthClient } from '@/components/auth/AuthClient';

export const dynamic = 'force-dynamic';

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="scrapbook-card p-6 text-center text-xs font-bold text-dull-gray">
          Cargando acceso IKIGAI...
        </div>
      }
    >
      <AuthClient />
    </Suspense>
  );
}
