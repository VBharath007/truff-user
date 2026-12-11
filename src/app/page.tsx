'use client';

import React from 'react';
import { useTurfArena } from '@/context/TurfArenaContext';
import { ExploreTurfsView } from '@/views/ExploreTurfsView';

export default function HomePage() {
  const {
    turfs,
    favoriteIds,
    toggleFavorite,
    openArena,
    openSlotBooking,
    searchQuery,
    selectedZone,
    selectedCity,
    defaultSport,
    setSettingsOpen,
    showToast,
  } = useTurfArena();

  return (
    <ExploreTurfsView
      turfs={turfs}
      favoriteIds={favoriteIds}
      onToggleFavorite={toggleFavorite}
      onSelectTurf={openArena}
      onBookTurf={(id) => openSlotBooking(id)}
      searchQuery={searchQuery}
      selectedZone={selectedZone}
      selectedCity={selectedCity}
      defaultSport={defaultSport}
      onOpenSettings={() => setSettingsOpen(true)}
      onShowToast={showToast}
    />
  );
}
