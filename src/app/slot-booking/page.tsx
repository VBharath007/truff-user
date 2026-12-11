'use client';

import React, { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTurfArena } from '@/context/TurfArenaContext';
import { SlotBookingView } from '@/views/SlotBookingView';

function SlotBookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    openAuthModal,
    sendOtp,
    turfs,
    refreshSyncDb,
    syncBookings,
    syncBlockedSlots,
    syncLeaves,
    selectedTurfId,
    setSelectedTurfId,
    prefilledSlotTime,
    confirmBooking,
    showToast,
  } = useTurfArena();

  const queryTurfId = searchParams.get('turf');
  const querySlot = searchParams.get('slot') || prefilledSlotTime;
  const activeTurf =
    turfs.find((t) => t.id === (queryTurfId || selectedTurfId)) || turfs[0];

  useEffect(() => {
    void refreshSyncDb();
  }, [refreshSyncDb]);

  useEffect(() => {
    if (queryTurfId && queryTurfId !== selectedTurfId) {
      setSelectedTurfId(queryTurfId);
    }
  }, [queryTurfId, selectedTurfId, setSelectedTurfId]);

  return (
    <SlotBookingView
      key={`${activeTurf.id}-${querySlot || ''}`}
      turf={activeTurf}
      initialSlotTime={querySlot || undefined}
      syncBookings={syncBookings}
      syncBlockedSlots={syncBlockedSlots}
      syncLeaves={syncLeaves}
      user={user}
      onOpenAuth={() => openAuthModal('login')}
      onOpenOtpVerify={async () => {
        await sendOtp(user?.phone);
        openAuthModal('otp');
      }}
      onBackToArenas={() => router.push(`/arenas/${activeTurf.id}`)}
      onConfirmBooking={confirmBooking}
      onShowToast={showToast}
    />
  );
}

export default function SlotBookingPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full py-16 text-center text-[14px] font-semibold text-[#3d4a43]">
          Loading slot availability...
        </div>
      }
    >
      <SlotBookingContent />
    </Suspense>
  );
}
