'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTurfArena } from '@/context/TurfArenaContext';
import { ArenaDetailsView } from '@/views/ArenaDetailsView';

export default function ArenaDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    turfs,
    setSelectedTurfId,
    favoriteIds,
    toggleFavorite,
    openSlotBooking,
    showToast,
  } = useTurfArena();

  const routeId = typeof params?.id === 'string' ? params.id : '';
  const activeTurf = turfs.find((t) => t.id === routeId) || turfs[0];

  useEffect(() => {
    if (activeTurf?.id) {
      setSelectedTurfId(activeTurf.id);
    }
  }, [activeTurf?.id, setSelectedTurfId]);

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
