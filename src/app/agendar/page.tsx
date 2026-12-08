import React, { Suspense } from 'react';
import { BookingFormClient } from '@/components/booking/BookingFormClient';

export const dynamic = 'force-dynamic';

export default function AgendarPage() {
  return (
    <Suspense
      fallback={
        <div className="scrapbook-card p-6 text-center text-xs font-bold text-dull-gray">
          Cargando formulario de IKIGAI...
        </div>
      }
    >
      <BookingFormClient />
    </Suspense>
  );
}
