import React, { useEffect, useRef, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_CLUB_FIXTURES,
  INITIAL_CLUBS,
  INITIAL_OWNER_SLOTS,
  INITIAL_TURFS,
} from './data/mockData';
import {
  Booking,
  Club,
  ClubFixture,
  OwnerSlot,
  SportCategory,
  ToastMessage,
  ViewId,
} from './types/turf';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  CancelBookingModal,
  ClubhouseModal,
  PolicyModal,
  QrPassModal,
  SettingsModal,
} from './components/Modals';
import { ExploreTurfsView } from './views/ExploreTurfsView';
import { ArenaDetailsView } from './views/ArenaDetailsView';
import { SlotBookingView } from './views/SlotBookingView';
import { MyBookingsView } from './views/MyBookingsView';
import { OwnerScheduleView } from './views/OwnerScheduleView';
import { FavoritesClubsView } from './views/FavoritesClubsView';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('explore-turfs');
  const [selectedTurfId, setSelectedTurfId] = useState<string>('greenfield-arena');
  const [prefilledSlotTime, setPrefilledSlotTime] = useState<string | undefined>(undefined);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStored<string[]>('turf_arena_v1_favorites', [
      'greenfield-arena',
      'arena-7-hub',
      'royal-striker-pitch',
    ])
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStored<Booking[]>('turf_arena_v1_bookings', INITIAL_BOOKINGS)
  );
  const [clubs, setClubs] = useState<Club[]>(() =>
    readStored<Club[]>('turf_arena_v1_clubs', INITIAL_CLUBS)
  );
  const [clubFixtures, setClubFixtures] = useState<ClubFixture[]>(() =>
    readStored<ClubFixture[]>('turf_arena_v1_fixtures', INITIAL_CLUB_FIXTURES)
  );
  const [ownerSlots, setOwnerSlots] = useState<OwnerSlot[]>(() =>
    readStored<OwnerSlot[]>('turf_arena_v1_owner_slots', INITIAL_OWNER_SLOTS)
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState('All Zones');
  const [selectedCity, setSelectedCity] = useState('Bengaluru Central');
  const [defaultSport, setDefaultSport] = useState<SportCategory>('all');

  // Shared Modals
  const [qrBooking, setQrBooking] = useState<Booking | null>(null);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [cancelTargetBooking, setCancelTargetBooking] = useState<Booking | null>(null);
  const [activeClubhouse, setActiveClubhouse] = useState<Club | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('turf_arena_v1_favorites', JSON.stringify(favoriteIds));
    } catch {
      // ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('turf_arena_v1_bookings', JSON.stringify(bookings));
    } catch {
      // ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem('turf_arena_v1_clubs', JSON.stringify(clubs));
    } catch {
      // ignore storage quota errors
    }
  }, [clubs]);

  useEffect(() => {
    try {
      window.localStorage.setItem('turf_arena_v1_fixtures', JSON.stringify(clubFixtures));
    } catch {
      // ignore storage quota errors
    }
  }, [clubFixtures]);

  useEffect(() => {
    try {
      window.localStorage.setItem('turf_arena_v1_owner_slots', JSON.stringify(ownerSlots));
    } catch {
      // ignore storage quota errors
    }
  }, [ownerSlots]);

  const showToast = (text: string, icon = 'check_circle') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, icon });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const navigateTo = (view: ViewId) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (turfId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(turfId);
      const next = exists ? prev.filter((id) => id !== turfId) : [...prev, turfId];
      const turfName = INITIAL_TURFS.find((t) => t.id === turfId)?.name || 'Arena';
      showToast(
        exists ? `Removed ${turfName} from favorites` : `Saved ${turfName} to favorites`,
        exists ? 'favorite_border' : 'favorite'
      );
      return next;
    });
  };

  const handleSelectTurf = (turfId: string) => {
    setSelectedTurfId(turfId);
    navigateTo('arena-details');
  };

  const handleBookTurf = (turfId: string, slotTime?: string) => {
    setSelectedTurfId(turfId);
    setPrefilledSlotTime(slotTime);
    navigateTo('slot-booking');
  };

  const handleConfirmBooking = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    navigateTo('my-bookings');
    setQrBooking(newBooking);
    showToast(`Slot #${newBooking.id} confirmed! Digital pass ready.`, 'verified');
  };

  const handleConfirmCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'cancelled',
              badgeText: 'Cancelled • Refunded',
              refundNote: `Refund of ₹${b.totalPaid.toLocaleString('en-IN')} credited to original payment source.`,
            }
          : b
      )
    );
    setCancelTargetBooking(null);
    showToast(`Booking #${bookingId} cancelled. Instant refund initiated.`, 'cancel');
  };

  const handleCreateClub = (club: Club) => {
    setClubs((prev) => [club, ...prev]);
  };

  const handleToggleRsvp = (fixtureId: string) => {
    setClubFixtures((prev) =>
      prev.map((f) => {
        if (f.id !== fixtureId) return f;
        const nextConfirmed = !f.rsvpConfirmed;
        showToast(
          nextConfirmed
            ? `Fixture RSVP confirmed for ${f.clubName}! Calendar synchronized.`
            : `RSVP updated for ${f.clubName}`,
          nextConfirmed ? 'event_available' : 'info'
        );
        return {
          ...f,
          rsvpConfirmed: nextConfirmed,
          inCount: nextConfirmed ? Math.min(f.totalCount, f.inCount + 1) : Math.max(0, f.inCount - 1),
        };
      })
    );
  };

  const handleBookClubSlot = (arenaName: string) => {
    const matched = INITIAL_TURFS.find((t) =>
      t.name.toLowerCase().includes(arenaName.toLowerCase())
    );
    handleBookTurf(matched?.id || 'greenfield-arena');
  };

  const activeTurf =
    INITIAL_TURFS.find((t) => t.id === selectedTurfId) || INITIAL_TURFS[0];
  const upcomingCount = bookings.filter((b) => b.status === 'upcoming').length;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#141e18] relative overflow-x-hidden selection:bg-[#FEF3C7] selection:text-[#064E3B]">
      {/* Ambient Background Blurs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[32rem] h-[32rem] rounded-full bg-[#064E3B]/10 blur-3xl" />
        <div className="absolute top-1/4 -right-16 w-[34rem] h-[34rem] rounded-full bg-[#D97706]/10 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-[30rem] h-[30rem] rounded-full bg-amber-100/50 blur-3xl" />
      </div>

      {/* Desktop Left Sidebar */}
      <Sidebar
        activeView={activeView}
        onNavigate={navigateTo}
        selectedCity={selectedCity}
        onChangeCity={(city) => {
          setSelectedCity(city);
          showToast(`Region switched to ${city}`, 'location_on');
        }}
        upcomingCount={upcomingCount}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main Layout Offset for Sidebar */}
      <div className="lg:pl-72 min-h-screen flex flex-col">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q && activeView !== 'explore-turfs') {
              setActiveView('explore-turfs');
            }
          }}
          selectedZone={selectedZone}
          onZoneChange={(zone) => {
            setSelectedZone(zone);
            if (activeView !== 'explore-turfs') {
              navigateTo('explore-turfs');
            }
          }}
          selectedCity={selectedCity}
          onNavigate={navigateTo}
          onShowToast={showToast}
        />

        <main className="flex-1 w-full pt-20 lg:pt-24 pb-24 lg:pb-10 px-4 sm:px-8 max-w-[1440px] mx-auto">
          {activeView === 'explore-turfs' && (
            <ExploreTurfsView
              turfs={INITIAL_TURFS}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onSelectTurf={handleSelectTurf}
              onBookTurf={(id) => handleBookTurf(id)}
              searchQuery={searchQuery}
              selectedZone={selectedZone}
              selectedCity={selectedCity}
              defaultSport={defaultSport}
              onOpenSettings={() => setSettingsOpen(true)}
              onShowToast={showToast}
            />
          )}

          {activeView === 'arena-details' && (
            <ArenaDetailsView
              turf={activeTurf}
              isFavorite={favoriteIds.includes(activeTurf.id)}
              onToggleFavorite={handleToggleFavorite}
              onBackToExplore={() => navigateTo('explore-turfs')}
              onProceedToSlots={(slotLabel) => handleBookTurf(activeTurf.id, slotLabel)}
              onShowToast={showToast}
            />
          )}

          {activeView === 'slot-booking' && (
            <SlotBookingView
              turf={activeTurf}
              initialSlotTime={prefilledSlotTime}
              onBackToArenas={() => navigateTo('arena-details')}
              onConfirmBooking={handleConfirmBooking}
              onShowToast={showToast}
            />
          )}

          {activeView === 'my-bookings' && (
            <MyBookingsView
              bookings={bookings}
              selectedCity={selectedCity}
              onOpenQrModal={(b) => setQrBooking(b)}
              onOpenPolicyModal={() => setPolicyOpen(true)}
              onRequestCancelBooking={(b) => setCancelTargetBooking(b)}
              onBookAgain={(turfId) => handleBookTurf(turfId)}
              onExploreTurfs={() => navigateTo('explore-turfs')}
              onShowToast={showToast}
            />
          )}

          {activeView === 'owner-schedule' && (
            <OwnerScheduleView
              turfs={INITIAL_TURFS}
              ownerSlots={ownerSlots}
              onUpdateSlots={setOwnerSlots}
              bookings={bookings}
              onSwitchToPlayerBookings={() => navigateTo('my-bookings')}
              onOpenQrModal={(b) => setQrBooking(b)}
              onOpenSettings={() => setSettingsOpen(true)}
              onShowToast={showToast}
            />
          )}

          {activeView === 'favorites-clubs' && (
            <FavoritesClubsView
              turfs={INITIAL_TURFS}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              clubs={clubs}
              onCreateClub={handleCreateClub}
              fixtures={clubFixtures}
              onToggleRsvp={handleToggleRsvp}
              onOpenClubhouse={(club) => setActiveClubhouse(club)}
              onBookTurf={(turfId) => handleBookTurf(turfId)}
              onExploreTurfs={() => navigateTo('explore-turfs')}
              onShowToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeView={activeView}
        onNavigate={navigateTo}
        upcomingCount={upcomingCount}
      />

      {/* Shared Modals */}
      <QrPassModal
        booking={qrBooking}
        onClose={() => setQrBooking(null)}
        onShowToast={showToast}
      />

      <PolicyModal open={policyOpen} onClose={() => setPolicyOpen(false)} />

      <CancelBookingModal
        booking={cancelTargetBooking}
        onClose={() => setCancelTargetBooking(null)}
        onConfirmCancel={handleConfirmCancelBooking}
      />

      <ClubhouseModal
        club={activeClubhouse}
        onClose={() => setActiveClubhouse(null)}
        onBookClubSlot={handleBookClubSlot}
        onShowToast={showToast}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        defaultSport={defaultSport}
        onChangeDefaultSport={(sport) => setDefaultSport(sport as SportCategory)}
        onShowToast={showToast}
      />

      {/* Toast Notification Banner */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#141e18] text-white shadow-2xl border border-[#D4AF37]/30 fade-in-up max-w-sm"
        >
          <span className="material-symbols-outlined text-[#F59E0B] text-[20px] shrink-0">
            {toast.icon}
          </span>
          <span className="text-[13px] font-semibold">{toast.text}</span>
        </div>
      )}
    </div>
  );
}
