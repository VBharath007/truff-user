'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTurfArena } from '@/context/TurfArenaContext';
import { OwnerScheduleView } from '@/views/OwnerScheduleView';

export default function OwnerSchedulePage() {
  const router = useRouter();
  const {
    turfs,
    ownerSlots,
    setOwnerSlots,
    bookings,
    setQrBooking,
    setSettingsOpen,
    showToast,
  } = useTurfArena();

  return (
    <OwnerScheduleView
      turfs={turfs}
      ownerSlots={ownerSlots}
      onUpdateSlots={setOwnerSlots}
      bookings={bookings}
      onSwitchToPlayerBookings={() => router.push('/my-bookings')}
      onOpenQrModal={(b) => setQrBooking(b)}
      onOpenSettings={() => setSettingsOpen(true)}
      onShowToast={showToast}
    />
  );
}
