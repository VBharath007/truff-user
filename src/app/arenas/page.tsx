'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTurfArena } from '@/context/TurfArenaContext';
import { ArenaDetailsView } from '@/views/ArenaDetailsView';

export default function ArenasIndexPage() {
  const router = useRouter();
  const {
    turfs,
    selectedTurfId,
    favoriteIds,
    toggleFavorite,
    openSlotBooking,
    showToast,
  } = useTurfArena();

  const activeTurf = turfs.find((t) => t.id === selectedTurfId) || turfs[0];

  return (
    <ArenaDetailsView
      turf={activeTurf}
      isFavorite={favoriteIds.includes(activeTurf.id)}
      onToggleFavorite={toggleFavorite}
      onBackToExplore={() => router.push('/')}
      onProceedToSlots={(slotLabel) => openSlotBooking(activeTurf.id, slotLabel)}
      onShowToast={showToast}
    />
  );
}
