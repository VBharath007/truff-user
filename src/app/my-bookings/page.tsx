'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTurfArena } from '@/context/TurfArenaContext';
import { MyBookingsView } from '@/views/MyBookingsView';

export default function MyBookingsPage() {
  const router = useRouter();
  const {
    bookings,
    selectedCity,
    setQrBooking,
    setPolicyOpen,
    setCancelTargetBooking,
    openSlotBooking,
    showToast,
  } = useTurfArena();

  return (
    <MyBookingsView
      bookings={bookings}
      selectedCity={selectedCity}
      onOpenQrModal={(b) => setQrBooking(b)}
      onOpenPolicyModal={() => setPolicyOpen(true)}
      onRequestCancelBooking={(b) => setCancelTargetBooking(b)}
      onBookAgain={(turfId) => openSlotBooking(turfId)}
      onExploreTurfs={() => router.push('/')}
      onShowToast={showToast}
    />
  );
}
