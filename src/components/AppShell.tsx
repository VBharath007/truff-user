'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTurfArena } from '@/context/TurfArenaContext';
import { getFirebaseAnalytics } from '@/lib/firebase-client';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import {
  CancelBookingModal,
  ClubhouseModal,
  PolicyModal,
  QrPassModal,
  SettingsModal,
} from '@/components/Modals';
import { AuthModal } from '@/components/AuthModal';
import { SportCategory } from '@/types/turf';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    void getFirebaseAnalytics();
  }, []);
  const {
    user,
    openAuthModal,
    sendOtp,
    updateProfile,
    logout,
    selectedTurfId,
    selectedCity,
    setSelectedCity,
    selectedZone,
    setSelectedZone,
    searchQuery,
    setSearchQuery,
    upcomingCount,
    defaultSport,
    setDefaultSport,
    qrBooking,
    setQrBooking,
    policyOpen,
    setPolicyOpen,
    cancelTargetBooking,
    setCancelTargetBooking,
    confirmCancelBooking,
    activeClubhouse,
    setActiveClubhouse,
    bookClubSlot,
    settingsOpen,
    setSettingsOpen,
    toast,
    showToast,
  } = useTurfArena();

  return (
    <div className="min-h-screen bg-[#FFFCF6] text-[#283B32] relative overflow-x-hidden selection:bg-[#FFF2C9] selection:text-[#283B32]">
      {/* Ambient Background Blurs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[32rem] h-[32rem] rounded-full bg-[#BFE5CC]/35 blur-3xl" />
        <div className="absolute top-1/4 -right-16 w-[34rem] h-[34rem] rounded-full bg-[#FFF2C9]/45 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-[30rem] h-[30rem] rounded-full bg-[#EAF1E9]/60 blur-3xl" />
      </div>

      {/* Desktop Left Sidebar */}
      <Sidebar
        selectedTurfId={selectedTurfId}
        selectedCity={selectedCity}
        onChangeCity={(city) => {
          setSelectedCity(city);
          showToast(`Region switched to ${city}`, 'location_on');
        }}
        upcomingCount={upcomingCount}
        onOpenSettings={() => setSettingsOpen(true)}
        user={user}
        onOpenAuth={() => openAuthModal('login')}
        onLogout={logout}
      />

      {/* Main Layout Offset for Sidebar */}
      <div className="lg:pl-72 min-h-screen flex flex-col">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q && pathname !== '/') {
              router.push('/');
            }
          }}
          selectedZone={selectedZone}
          onZoneChange={(zone) => {
            setSelectedZone(zone);
            if (pathname !== '/') {
              router.push('/');
            }
          }}
          selectedCity={selectedCity}
          onChangeCity={(city) => {
            setSelectedCity(city);
            showToast(`Region switched to ${city}`, 'location_on');
          }}
          selectedTurfId={selectedTurfId}
          onShowToast={showToast}
          user={user}
          onOpenAuth={() => openAuthModal('login')}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="flex-1 w-full pt-20 lg:pt-24 pb-24 lg:pb-10 px-4 sm:px-8 max-w-[1440px] mx-auto">
          {children}
        </main>

        {/* Pale Herb Footer */}
        <footer className="mt-auto border-t border-[#E9E9DF] bg-[#EAF1E9] px-4 sm:px-8 py-5 pb-24 lg:pb-5 text-[#283B32]">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px]">
            <span className="font-bold text-[#283B32]">
              Turf Arena · Instant Pitch Booking
            </span>
            <span className="text-[#56685F]">
              Verified Floodlit Arenas · Madurai &amp; Bengaluru
            </span>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav selectedTurfId={selectedTurfId} upcomingCount={upcomingCount} />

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
        onConfirmCancel={confirmCancelBooking}
      />

      <ClubhouseModal
        club={activeClubhouse}
        onClose={() => setActiveClubhouse(null)}
        onBookClubSlot={bookClubSlot}
        onShowToast={showToast}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        defaultSport={defaultSport}
        onChangeDefaultSport={(sport) => setDefaultSport(sport as SportCategory)}
        onShowToast={showToast}
        user={user}
        onUpdateProfile={updateProfile}
        onOpenOtpVerify={async () => {
          await sendOtp(user?.phone);
          openAuthModal('otp');
        }}
        onOpenAuth={() => openAuthModal('login')}
        onLogout={logout}
      />

      <AuthModal />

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
