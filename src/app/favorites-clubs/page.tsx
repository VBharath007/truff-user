'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTurfArena } from '@/context/TurfArenaContext';
import { FavoritesClubsView } from '@/views/FavoritesClubsView';

export default function FavoritesClubsPage() {
  const router = useRouter();
  const {
    turfs,
    favoriteIds,
    toggleFavorite,
    clubs,
    createClub,
    clubFixtures,
    toggleRsvp,
    setActiveClubhouse,
    openSlotBooking,
    showToast,
  } = useTurfArena();

  return (
    <FavoritesClubsView
      turfs={turfs}
      favoriteIds={favoriteIds}
      onToggleFavorite={toggleFavorite}
      clubs={clubs}
      onCreateClub={createClub}
      fixtures={clubFixtures}
      onToggleRsvp={toggleRsvp}
      onOpenClubhouse={(club) => setActiveClubhouse(club)}
      onBookTurf={(turfId) => openSlotBooking(turfId)}
      onExploreTurfs={() => router.push('/')}
      onShowToast={showToast}
    />
  );
}
