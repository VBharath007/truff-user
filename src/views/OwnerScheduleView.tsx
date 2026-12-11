'use client';

import React, { useRef, useState } from 'react';
import { Booking, OwnerSlot, Turf } from '../types/turf';
import { OWNER_SPOTLIGHT_IMG, OWNER_VENUE_THUMB } from '../data/mockData';
import { TurfImage } from '../components/TurfImage';

interface OwnerScheduleViewProps {
  turfs: Turf[];
  ownerSlots: OwnerSlot[];
  onUpdateSlots: React.Dispatch<React.SetStateAction<OwnerSlot[]>>;
  bookings: Booking[];
  onSwitchToPlayerBookings: () => void;
  onOpenQrModal: (booking: Booking) => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

const SCHEDULE_DATES = [
  'Sun, Nov 17',
  'Today, Nov 18',
  'Tue, Nov 19',
  'Wed, Nov 20',
  'Thu, Nov 21',
];

export const OwnerScheduleView: React.FC<OwnerScheduleViewProps> = ({
  turfs,
  ownerSlots,
  onUpdateSlots,
  bookings,
  onSwitchToPlayerBookings,
  onOpenQrModal,
  onOpenSettings,
  onShowToast,
}) => {
  const [selectedVenueId, setSelectedVenueId] = useState<string>(turfs[0]?.id || 'greenfield-arena');
  const [venueDropdownOpen, setVenueDropdownOpen] = useState(false);
  const [activeCourtId, setActiveCourtId] = useState<'court-a' | 'court-b'>('court-a');
  const [dateIdx, setDateIdx] = useState(1); // Today, Nov 18
  const [viewGranularity, setViewGranularity] = useState<'day' | 'week'>('day');

  // Walk-in form state
  const walkInInputRef = useRef<HTMLInputElement | null>(null);
  const [walkInName, setWalkInName] = useState('Gokul Sundar');
  const [walkInPhone, setWalkInPhone] = useState('+91 94441 23456');
  const [walkInCourt, setWalkInCourt] = useState<'court-a' | 'court-b'>('court-a');
  const [walkInSlotId, setWalkInSlotId] = useState('os-1');
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'card'>('cash');

  // Inline modals for Block Court, Edit Pricing, Day Report
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockReason, setBlockReason] = useState('Turf Brushing & Sprinkler Maintenance');
  const [blockSlotId, setBlockSlotId] = useState('');

  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [baseRateInput, setBaseRateInput] = useState(1200);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [checkedInIds, setCheckedInIds] = useState<string[]>([]);

  const selectedVenue = turfs.find((t) => t.id === selectedVenueId) || turfs[0];
  const courtSlots = ownerSlots.filter((s) => s.courtId === activeCourtId);

  const availableWalkInSlots = ownerSlots.filter(
    (s) => s.courtId === walkInCourt && s.status === 'available'
  );

  // Dynamic KPIs
  const bookedSlots = ownerSlots.filter(
    (s) => s.status === 'online' || s.status === 'walkin' || s.status === 'corporate'
  );
  const onlineRevenue = ownerSlots
    .filter((s) => s.status === 'online' || s.status === 'corporate')
    .reduce((sum, s) => sum + s.price, 0);
  const cashRevenue = ownerSlots
    .filter((s) => s.status === 'walkin')
    .reduce((sum, s) => sum + s.price, 0);
  const totalRevenue = onlineRevenue + cashRevenue;
  const maintenanceSlots = ownerSlots.filter((s) => s.status === 'maintenance');
  const occupancyPct = Math.min(98, Math.round((bookedSlots.length / Math.max(1, ownerSlots.length)) * 100) + 25);

  const spotlightBooking =
    bookings.find((b) => b.status === 'upcoming') || bookings[0];

  const handleQuickWalkInSelect = (slot: OwnerSlot) => {
    setWalkInCourt(slot.courtId as 'court-a' | 'court-b');
    setWalkInSlotId(slot.id);
    walkInInputRef.current?.focus();
    walkInInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    onShowToast(`Selected ${slot.rangeLabel} for quick walk-in`, 'add_circle');
  };

  const handleConfirmWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId =
      availableWalkInSlots.find((s) => s.id === walkInSlotId)?.id ||
      availableWalkInSlots[0]?.id;
    if (!targetId) {
      onShowToast('No available slots left on this court for walk-in', 'info');
      return;
    }

    const payLabel =
      paymentMode === 'cash' ? 'Cash Collected' : paymentMode === 'upi' ? 'UPI Verified' : 'Card POS';

    onUpdateSlots((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              status: 'walkin',
              playerName: walkInName.trim() || 'Walk-in Squad',
              phone: walkInPhone,
              bookingRef: payLabel,
              extraNotes: `Mobile: ${walkInPhone}`,
              paymentInfo: `₹${s.price.toLocaleString('en-IN')} ${payLabel}`,
            }
          : s
      )
    );
    onShowToast(`Walk-in confirmed for ${walkInName || 'Player'} (${payLabel})`, 'verified');
  };

  const handleUnblockSlot = (slotId: string) => {
    onUpdateSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? {
              ...s,
              status: 'available',
              price: s.price > 0 ? s.price : 1200,
              maintenanceTitle: undefined,
              maintenanceCrew: undefined,
            }
          : s
      )
    );
    onShowToast('Court slot unblocked and opened for bookings', 'lock_open');
  };

  const handleOpenBlockModal = () => {
    const firstAvail = courtSlots.find((s) => s.status === 'available');
    setBlockSlotId(firstAvail?.id || courtSlots[0]?.id || '');
    setBlockModalOpen(true);
  };

  const handleConfirmBlockSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockSlotId) return;
    onUpdateSlots((prev) =>
      prev.map((s) =>
        s.id === blockSlotId
          ? {
              ...s,
              status: 'maintenance',
              maintenanceTitle: blockReason || 'Scheduled Court Maintenance',
              maintenanceCrew: 'Ground Crew Assigned: Ramesh & Team (Court unavailable)',
            }
          : s
      )
    );
    setBlockModalOpen(false);
    onShowToast('Slot marked under maintenance block', 'block');
  };

  const handleUpdatePricing = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSlots((prev) =>
      prev.map((s) =>
        s.courtId === activeCourtId && s.status === 'available'
          ? { ...s, price: baseRateInput }
          : s
      )
    );
    setPricingModalOpen(false);
    onShowToast(`Updated available slot rates to ₹${baseRateInput.toLocaleString('en-IN')}/hr`, 'sell');
  };

  const selectedWalkInSlot =
    ownerSlots.find((s) => s.id === walkInSlotId) || availableWalkInSlots[0];

  return (
    <div className="flex flex-col w-full fade-in-up">
      {/* Top Glass Context & Mode Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          {/* Venue Selector Dropdown Glass Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setVenueDropdownOpen((o) => !o)}
              className="flex items-center gap-3 p-2 pr-4 bg-white/85 backdrop-blur-2xl rounded-xl shadow-sm border border-amber-900/10 hover:border-[#064E3B]/25 transition-all text-left"
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 shadow-inner">
                <TurfImage
                  src={OWNER_VENUE_THUMB}
                  alt={selectedVenue.name}
                  fallbackTitle={selectedVenue.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-[18px] text-[#141e18] font-bold">{selectedVenue.name}</span>
                  <span className="material-symbols-outlined text-[#6d7770] text-[18px]">
                    expand_more
                  </span>
                </div>
                <span className="text-[11px] text-[#6d7770] flex items-center gap-1">
                  <span className="material-symbols-outlined text-[#065F46] text-[14px]">
                    location_on
                  </span>
                  {selectedVenue.location}
                </span>
              </div>
            </button>

            {venueDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-amber-900/10 py-1.5 z-40">
                {turfs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedVenueId(t.id);
                      setVenueDropdownOpen(false);
                      onShowToast(`Switched operations view to ${t.name}`, 'stadium');
                    }}
                    className={`w-full text-left px-4 py-2.5 flex items-center justify-between text-[13px] transition-colors ${
                      t.id === selectedVenueId
                        ? 'bg-[#ECFDF5] text-[#064E3B] font-bold'
                        : 'text-[#141e18] hover:bg-[#F4EFEA]'
                    }`}
                  >
                    <span>{t.name}</span>
                    <span className="text-[11px] text-[#6d7770]">{t.city}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="h-8 w-px bg-[#bfc9c3]/40 hidden sm:block" />

          <div className="flex items-center gap-2 px-4 py-2 bg-[#10b981]/15 border border-[#059669]/30 backdrop-blur-md rounded-full shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse ring-4 ring-[#10b981]/20" />
            <span className="text-[12px] text-[#059669] font-bold uppercase tracking-wider whitespace-nowrap">
              Live Turf Operations
            </span>
          </div>
        </div>

        {/* Mode Selector & Player Toggle */}
        <div className="flex items-center gap-2 self-start lg:self-auto">
          <div className="flex items-center p-1 bg-[#efeeeb]/85 backdrop-blur-xl rounded-xl shadow-inner border border-white/60">
            <button
              type="button"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#064E3B] text-[13px] shadow-sm font-bold transition-all border border-[#064E3B]/10 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-[#064E3B]">
                space_dashboard
              </span>
              <span>Owner Workspace</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToPlayerBookings}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[#3d4a43] hover:text-[#141e18] text-[13px] font-semibold transition-all whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">sports_soccer</span>
              <span>My Player Bookings</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Arena Settings"
            aria-label="Arena Settings"
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/85 text-[#141e18] hover:bg-[#efeeeb] transition-colors shadow-sm border border-amber-900/10"
          >
            <span className="material-symbols-outlined text-[20px] text-[#6d7770]">tune</span>
          </button>
        </div>
      </div>

      {/* Bento Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {/* Card 1 */}
        <div className="relative overflow-hidden p-5 rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group border border-amber-900/10">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-bold block mb-1">
                Today&apos;s Total Bookings
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#059669] text-[12px] font-bold border border-[#059669]/25 tabular-nums">
                {bookedSlots.length}{' '}
                <span className="text-[14px] text-[#6d7770] font-medium">
                  / {ownerSlots.length} slots
                </span>
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] flex items-center justify-center text-[#059669] group-hover:scale-110 transition-transform shadow-xs">
              <span className="material-symbols-outlined text-[26px]">event_available</span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] text-[#059669] font-bold px-2 py-0.5 rounded-full bg-[#D1FAE5] border border-[#059669]/20">
              <span className="material-symbols-outlined text-[14px]">trending_up</span> +38% vs
              yesterday
            </span>
            <span className="text-[11px] text-[#6d7770]">
              {bookedSlots.length} active matches
            </span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="relative overflow-hidden p-5 rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group border border-amber-900/10">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-bold block mb-1">
                Peak Occupancy
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#059669] text-[12px] font-bold border border-[#059669]/25 tabular-nums">
                {occupancyPct}%
              </span>
            </div>
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[#e2e5e1]"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-[#059669]"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${occupancyPct}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
              <span className="absolute text-[11px] text-[#059669] font-bold tabular-nums">
                {occupancyPct}%
              </span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#D97706] font-semibold px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/20">
              Prime 5 PM - 11 PM
            </span>
            <span className="text-[11px] text-[#6d7770] tabular-nums">
              {ownerSlots.filter((s) => s.status === 'available').length} slots open
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="relative overflow-hidden p-5 rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group border border-amber-900/10">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-bold block mb-1">
                Today&apos;s Revenue
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#059669] text-[12px] font-bold border border-[#059669]/25 tabular-nums">
                ₹ {totalRevenue.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center text-[#D97706] group-hover:scale-110 transition-transform shadow-xs">
              <span className="material-symbols-outlined text-[26px]">payments</span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#059669] font-bold px-2 py-0.5 rounded-full bg-[#D1FAE5]/70 tabular-nums">
              ₹{onlineRevenue.toLocaleString('en-IN')} Online
            </span>
            <span className="w-1 h-1 rounded-full bg-[#6d7770]" />
            <span className="text-[11px] text-[#D97706] font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] tabular-nums">
              ₹{cashRevenue.toLocaleString('en-IN')} Cash
            </span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="relative overflow-hidden p-5 rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group border border-amber-900/10">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-bold block mb-1">
                Maintenance Queue
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#059669] text-[12px] font-bold border border-[#059669]/25">
                {maintenanceSlots.length > 0
                  ? maintenanceSlots[0].courtId === 'court-b'
                    ? 'Court B'
                    : 'Court A'
                  : 'All Clear'}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#ffdad6]/70 flex items-center justify-center text-[#ba1a1a] group-hover:scale-110 transition-transform shadow-xs">
              <span className="material-symbols-outlined text-[26px]">build_circle</span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#ba1a1a] font-bold px-2 py-0.5 rounded-full bg-[#ffdad6]/75">
              {maintenanceSlots[0]?.rangeLabel || 'No blocks active'}
            </span>
            <span className="text-[11px] text-[#6d7770] truncate max-w-[140px]">
              {maintenanceSlots[0]?.maintenanceTitle || 'Turf sprinkler check'}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Master Timeline Scheduler (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Action & View Controls Glass Strip */}
          <div className="p-4 rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border border-amber-900/10">
            {/* Pitch Toggle Switcher Tabs */}
            <div className="flex items-center p-1 bg-[#efeeeb]/75 rounded-xl border border-white/60">
              <button
                type="button"
                onClick={() => setActiveCourtId('court-a')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] transition-all duration-200 whitespace-nowrap ${
                  activeCourtId === 'court-a'
                    ? 'bg-[#059669] text-white shadow-sm font-semibold'
                    : 'text-[#3d4a43] hover:text-[#141e18] hover:bg-white/50 font-medium'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">sports_soccer</span>
                <span>Court A · 5v5</span>
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] ring-2 ring-white/40" />
              </button>
              <button
                type="button"
                onClick={() => setActiveCourtId('court-b')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] transition-all duration-200 whitespace-nowrap ${
                  activeCourtId === 'court-b'
                    ? 'bg-[#059669] text-white shadow-sm font-semibold'
                    : 'text-[#3d4a43] hover:text-[#141e18] hover:bg-white/50 font-medium'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">sports_cricket</span>
                <span>Court B · Box Cricket</span>
              </button>
            </div>

            {/* Date Stepper & Day/Week */}
            <div className="flex items-center justify-between sm:justify-end gap-2">
              <div className="flex items-center gap-1 bg-[#F4EFEA]/85 px-2 py-1.5 rounded-xl border border-amber-900/10 shadow-xs">
                <button
                  type="button"
                  aria-label="Previous day"
                  onClick={() => setDateIdx((i) => Math.max(0, i - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6d7770] hover:text-[#141e18] hover:bg-white active:scale-90 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                <div className="flex items-center gap-1.5 px-2 text-[13px] text-[#141e18] font-bold whitespace-nowrap">
                  <span className="material-symbols-outlined text-[#065F46] text-[18px]">
                    calendar_today
                  </span>
                  <span>{SCHEDULE_DATES[dateIdx]}</span>
                </div>
                <button
                  type="button"
                  aria-label="Next day"
                  onClick={() => setDateIdx((i) => Math.min(SCHEDULE_DATES.length - 1, i + 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6d7770] hover:text-[#141e18] hover:bg-white active:scale-90 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>

              <div className="hidden xl:flex items-center bg-[#F4EFEA]/85 p-1 rounded-xl border border-amber-900/10 shadow-xs">
                <button
                  type="button"
                  onClick={() => setViewGranularity('day')}
                  className={`px-3 py-1 rounded-lg text-[11px] transition-all ${
                    viewGranularity === 'day'
                      ? 'bg-white text-[#064E3B] font-bold shadow-xs'
                      : 'text-[#6d7770] hover:text-[#141e18] font-medium'
                  }`}
                >
                  Day
                </button>
                <button
                  type="button"
                  onClick={() => setViewGranularity('week')}
                  className={`px-3 py-1 rounded-lg text-[11px] transition-all ${
                    viewGranularity === 'week'
                      ? 'bg-white text-[#064E3B] font-bold shadow-xs'
                      : 'text-[#6d7770] hover:text-[#141e18] font-medium'
                  }`}
                >
                  Week
                </button>
              </div>
            </div>
          </div>

          {/* Quick Owner Action Buttons Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setWalkInCourt(activeCourtId);
                walkInInputRef.current?.focus();
                walkInInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#059669] text-white text-[13px] shadow-sm hover:shadow-md hover:bg-[#047857] hover:-translate-y-0.5 transition-all font-bold group"
            >
              <span className="material-symbols-outlined text-[20px] text-[#D1FAE5] group-hover:scale-110 transition-transform">
                add_circle
              </span>
              <span className="truncate">Add Walk-in</span>
            </button>
            <button
              type="button"
              onClick={handleOpenBlockModal}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/95 text-[#141e18] hover:text-[#ba1a1a] hover:border-[#ba1a1a]/30 hover:-translate-y-0.5 text-[13px] font-semibold shadow-sm hover:shadow-md transition-all border border-amber-900/10 group"
            >
              <span className="material-symbols-outlined text-[#D97706] text-[20px] group-hover:text-[#ba1a1a]">
                block
              </span>
              <span className="truncate">Block Court</span>
            </button>
            <button
              type="button"
              onClick={() => setPricingModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/95 text-[#141e18] hover:text-[#064E3B] hover:border-[#065F46]/30 hover:-translate-y-0.5 text-[13px] font-semibold shadow-sm hover:shadow-md transition-all border border-amber-900/10 group"
            >
              <span className="material-symbols-outlined text-[#064E3B] text-[20px]">sell</span>
              <span className="truncate">Edit Pricing</span>
            </button>
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/95 text-[#141e18] hover:text-[#D97706] hover:border-[#F59E0B]/30 hover:-translate-y-0.5 text-[13px] font-semibold shadow-sm hover:shadow-md transition-all border border-amber-900/10 group"
            >
              <span className="material-symbols-outlined text-[#F59E0B] text-[20px]">
                file_download
              </span>
              <span className="truncate">Day Report</span>
            </button>
          </div>

          {/* Schedule Container */}
          {viewGranularity === 'week' ? (
            <div className="rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm p-5 border border-amber-900/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[18px] font-bold text-[#064E3B]">
                  7-Day Prime Occupancy Overview · {activeCourtId === 'court-a' ? 'Court A' : 'Court B'}
                </h3>
                <button
                  type="button"
                  onClick={() => setViewGranularity('day')}
                  className="text-[12px] font-bold text-[#059669] hover:underline"
                >
                  Back to Hourly Timeline
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
                  const pct = [82, 76, 88, 91, 95, 100, 94][idx];
                  return (
                    <div
                      key={day}
                      onClick={() => setViewGranularity('day')}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-amber-900/10 hover:border-[#059669]/40 cursor-pointer transition-all flex flex-col gap-2"
                    >
                      <span className="text-[12px] font-bold text-[#064E3B]">{day}</span>
                      <span className="text-[20px] font-extrabold text-[#141e18] tabular-nums">
                        {pct}%
                      </span>
                      <div className="w-full h-1.5 rounded-full bg-[#e2e5e1] overflow-hidden">
                        <div
                          className="h-full bg-[#059669] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#6d7770] font-semibold">
                        {Math.round((pct / 100) * 14)}/14 slots
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm p-4 flex flex-col gap-2.5 border border-amber-900/10">
              {/* Timeline Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
                <div className="flex items-center gap-2">
                  <span className="text-[18px] text-[#141e18] font-bold">
                    Evening Prime Schedule
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#059669] text-[11px] font-bold border border-[#059669]/25">
                    {activeCourtId === 'court-a' ? 'Court A' : 'Court B'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6d7770] font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" /> Booked Online
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" /> Walk-in
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ba1a1a]" /> Maintenance
                  </span>
                </div>
              </div>

              {/* Slots */}
              {courtSlots.map((slot) => {
                if (slot.status === 'available') {
                  return (
                    <div
                      key={slot.id}
                      className="group flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-white/95 hover:bg-white shadow-xs hover:shadow-md hover:border-[#059669]/40 hover:-translate-y-0.5 transition-all duration-200 gap-3 border border-[#e2e5e1]/60"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col min-w-[96px]">
                          <span className="text-[18px] font-extrabold text-[#141e18] tabular-nums group-hover:text-[#064E3B]">
                            {slot.hourLabel}
                          </span>
                          <span className="text-[11px] text-[#6d7770]">{slot.rangeLabel}</span>
                        </div>
                        <div className="h-8 w-px bg-[#eae7e2] hidden md:block" />
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#10b981]/15 text-[#059669] text-[12px] font-bold border border-[#059669]/20">
                            <span className="material-symbols-outlined text-[16px]">
                              check_circle
                            </span>
                            Slot Available
                          </span>
                          <span className="text-[12px] text-[#6d7770]">
                            Rate:{' '}
                            <strong className="text-[#141e18] tabular-nums">
                              ₹{slot.price.toLocaleString('en-IN')}
                            </strong>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 self-end md:self-auto">
                        <button
                          type="button"
                          onClick={() => handleQuickWalkInSelect(slot)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#10b981]/20 hover:bg-[#10b981]/30 text-[#059669] text-[12px] font-bold transition-all flex items-center gap-1 border border-[#059669]/20 whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span> Quick
                          Walk-in
                        </button>
                      </div>
                    </div>
                  );
                }

                if (slot.status === 'online') {
                  return (
                    <div
                      key={slot.id}
                      className="group flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-[#ECFDF5]/85 hover:bg-[#ECFDF5] shadow-xs hover:shadow-md transition-all duration-200 gap-3 border border-[#059669]/20"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col min-w-[96px]">
                          <span className="text-[18px] text-[#059669] tabular-nums font-bold">
                            {slot.hourLabel}
                          </span>
                          <span className="text-[11px] text-[#059669]/75">{slot.rangeLabel}</span>
                        </div>
                        <div className="h-8 w-px bg-[#059669]/20 hidden md:block" />
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#059669] text-white text-[11px] font-bold">
                              <span className="material-symbols-outlined text-[14px]">
                                smartphone
                              </span>
                              Booked · Online
                            </span>
                            <span className="text-[15px] text-[#141e18] font-bold">
                              {slot.playerName}
                            </span>
                            {slot.bookingRef && (
                              <span className="px-2 py-0.5 rounded-md bg-white text-[11px] text-[#6d7770] font-semibold border border-[#e2e5e1]">
                                {slot.bookingRef}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2.5 mt-1 text-[11px] text-[#6d7770] flex-wrap">
                            {slot.matchType && (
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px] text-[#059669]">
                                  sports_soccer
                                </span>
                                {slot.matchType}
                              </span>
                            )}
                            {slot.phone && <span>• {slot.phone}</span>}
                            {slot.paymentInfo && (
                              <span className="text-[#059669] font-bold tabular-nums">
                                • {slot.paymentInfo}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 self-end md:self-auto">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenQrModal({
                              id: slot.bookingRef || 'TA1024',
                              turfId: selectedVenue.id,
                              turfName: `${selectedVenue.name} • ${activeCourtId === 'court-a' ? 'Court A' : 'Court B'}`,
                              courtName: activeCourtId === 'court-a' ? 'Court A (5v5)' : 'Court B',
                              pitchType: 'FIFA Quality Pro 4G',
                              sportLabel: slot.matchType || '5v5 Football',
                              badgeText: 'Confirmed',
                              location: selectedVenue.location,
                              dateLabel: SCHEDULE_DATES[dateIdx],
                              timeSlot: slot.rangeLabel,
                              durationMinutes: 60,
                              totalPaid: slot.price,
                              paymentMethod: 'UPI',
                              status: 'upcoming',
                              image: OWNER_SPOTLIGHT_IMG,
                              addons: [],
                            })
                          }
                          className="px-3.5 py-1.5 rounded-lg bg-white hover:text-[#064E3B] text-[#141e18] text-[12px] font-semibold shadow-xs transition-all flex items-center gap-1 border border-amber-900/10 whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[16px] text-[#059669]">
                            badge
                          </span>
                          Pass Details
                        </button>
                      </div>
                    </div>
                  );
                }

                if (slot.status === 'walkin') {
                  return (
                    <div
                      key={slot.id}
                      className="group flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-[#FEF3C7]/45 hover:bg-[#FEF3C7]/65 shadow-xs hover:shadow-md transition-all duration-200 gap-3 border border-[#F59E0B]/25"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col min-w-[96px]">
                          <span className="text-[18px] text-[#D97706] tabular-nums font-bold">
                            {slot.hourLabel}
                          </span>
                          <span className="text-[11px] text-[#D97706]/80">{slot.rangeLabel}</span>
                        </div>
                        <div className="h-8 w-px bg-[#F59E0B]/30 hidden md:block" />
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F59E0B] text-white text-[11px] font-bold">
                              <span className="material-symbols-outlined text-[14px]">person</span>
                              Booked · Walk-in
                            </span>
                            <span className="text-[15px] text-[#141e18] font-bold">
                              {slot.playerName}
                            </span>
                            {slot.bookingRef && (
                              <span className="px-2 py-0.5 rounded-md bg-white text-[11px] text-[#D97706] font-semibold border border-[#F59E0B]/30">
                                {slot.bookingRef}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6d7770] flex-wrap">
                            {slot.extraNotes && <span>{slot.extraNotes} •</span>}
                            <span className="text-[#D97706] font-bold tabular-nums">
                              {slot.paymentInfo}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 self-end md:self-auto">
                        <button
                          type="button"
                          onClick={() =>
                            onShowToast(
                              `Walk-in receipt printed for ${slot.playerName} (₹${slot.price})`,
                              'receipt_long'
                            )
                          }
                          className="px-3.5 py-1.5 rounded-lg bg-white text-[#141e18] text-[12px] font-semibold shadow-xs hover:text-[#D97706] transition-all flex items-center gap-1 border border-[#F59E0B]/25 whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[16px] text-[#D97706]">
                            receipt_long
                          </span>
                          Receipt
                        </button>
                      </div>
                    </div>
                  );
                }

                if (slot.status === 'maintenance') {
                  return (
                    <div
                      key={slot.id}
                      className="group flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-[#ffdad6]/35 hover:bg-[#ffdad6]/45 shadow-xs transition-all duration-200 gap-3 border border-[#ba1a1a]/25 caution-stripes"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col min-w-[96px]">
                          <span className="text-[18px] text-[#ba1a1a] tabular-nums font-bold">
                            {slot.hourLabel}
                          </span>
                          <span className="text-[11px] text-[#ba1a1a]/75">{slot.rangeLabel}</span>
                        </div>
                        <div className="h-8 w-px bg-[#ba1a1a]/20 hidden md:block" />
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffdad6] text-[#ba1a1a] text-[11px] font-bold">
                              <span className="material-symbols-outlined text-[14px]">handyman</span>
                              Blocked · Maintenance
                            </span>
                            <span className="text-[15px] text-[#141e18] font-bold">
                              {slot.maintenanceTitle}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#6d7770] mt-1">
                            {slot.maintenanceCrew}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 self-end md:self-auto">
                        <button
                          type="button"
                          onClick={() => handleUnblockSlot(slot.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-[#FAF8F5] text-[#ba1a1a] text-[12px] font-semibold shadow-xs transition-all flex items-center gap-1 border border-[#ba1a1a]/20 whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[16px]">lock_open</span>
                          Unblock
                        </button>
                      </div>
                    </div>
                  );
                }

                // corporate
                const isCheckedIn = checkedInIds.includes(slot.id);
                return (
                  <div
                    key={slot.id}
                    className="group flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-[#ECFDF5]/85 hover:bg-[#ECFDF5] shadow-xs hover:shadow-md transition-all duration-200 gap-3 border border-[#059669]/20"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col min-w-[96px]">
                        <span className="text-[18px] text-[#059669] tabular-nums font-bold">
                          {slot.hourLabel}
                        </span>
                        <span className="text-[11px] text-[#059669]/75">{slot.rangeLabel}</span>
                      </div>
                      <div className="h-8 w-px bg-[#059669]/20 hidden md:block" />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#059669] text-white text-[11px] font-bold">
                            <span className="material-symbols-outlined text-[14px]">apartment</span>
                            Booked · Corporate
                          </span>
                          <span className="text-[15px] text-[#141e18] font-bold">
                            {slot.playerName}
                          </span>
                          {slot.vipBadge && (
                            <span className="px-2 py-0.5 rounded-md bg-[#F59E0B] text-white text-[10px] font-bold uppercase tracking-wider">
                              {slot.vipBadge}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6d7770] flex-wrap">
                          <span>{slot.extraNotes} •</span>
                          <span className="text-[#059669] font-bold tabular-nums">
                            {slot.paymentInfo}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 self-end md:self-auto">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isCheckedIn) {
                            setCheckedInIds((prev) => [...prev, slot.id]);
                            onShowToast(
                              `${slot.playerName} checked in via gate scanner`,
                              'qr_code_scanner'
                            );
                          }
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold shadow-xs transition-all flex items-center gap-1 border whitespace-nowrap ${
                          isCheckedIn
                            ? 'bg-[#064E3B] text-white border-[#064E3B]'
                            : 'bg-white text-[#141e18] hover:text-[#064E3B] border-amber-900/10'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isCheckedIn ? 'verified' : 'qr_code_scanner'}
                        </span>
                        {isCheckedIn ? 'Checked In ✓' : 'Scan Check-in'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Spotlight Pass & Add Walk-in Form (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Player Pass Spotlight Card */}
          <div className="p-5 rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm flex flex-col gap-4 border border-amber-900/10">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F59E0B] text-white text-[11px] font-bold uppercase tracking-wider shadow-xs">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Confirmed Match
              </span>
              <span className="text-[11px] text-[#064E3B] font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" /> Today
              </span>
            </div>

            <div className="relative h-44 rounded-xl overflow-hidden shadow-sm group">
              <TurfImage
                src={OWNER_SPOTLIGHT_IMG}
                alt="Greenfield Arena Aerial Floodlight Pitch"
                fallbackTitle={selectedVenue.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#064E3B]/90 via-[#064E3B]/30 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div className="text-white">
                  <span className="text-[18px] block font-bold leading-tight">
                    {selectedVenue.name}
                  </span>
                  <span className="text-[12px] text-[#D1FAE5] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">sports_soccer</span>
                    Court A · FIFA 4G Turf
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-md text-white text-[11px] font-bold border border-white/30">
                  1h Session
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 p-4 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/10">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#6d7770] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#065F46]">
                    calendar_today
                  </span>
                  Date
                </span>
                <span className="text-[#141e18] font-bold">
                  {spotlightBooking?.dateLabel || 'Mon, Nov 18'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#6d7770] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#065F46]">
                    schedule
                  </span>
                  Time
                </span>
                <span className="text-[#141e18] font-bold tabular-nums">
                  {spotlightBooking?.timeSlot || '7:00 PM – 8:00 PM'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#6d7770] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#D97706]">
                    confirmation_number
                  </span>
                  Booking ID
                </span>
                <span className="text-[#064E3B] font-mono font-bold tracking-wide">
                  {spotlightBooking?.id || 'TA1024'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px] pt-2 border-t border-[#bfc9c3]/40">
                <span className="text-[#6d7770] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#D97706]">
                    account_balance_wallet
                  </span>
                  Paid Amount
                </span>
                <span className="text-[18px] text-[#064E3B] font-extrabold tabular-nums">
                  ₹ {(spotlightBooking?.totalPaid || 1200).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onShowToast(`Sent venue gate directions to ${selectedVenue.name}`, 'near_me')
                }
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white hover:bg-[#efeeeb] text-[#141e18] text-[12px] font-bold shadow-xs transition-all border border-amber-900/10"
              >
                <span className="material-symbols-outlined text-[#064E3B] text-[18px]">
                  near_me
                </span>
                <span>Get Directions</span>
              </button>
              <button
                type="button"
                onClick={() => spotlightBooking && onOpenQrModal(spotlightBooking)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#064E3B] text-white hover:bg-[#065F46] text-[12px] font-bold shadow-sm transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                <span>View QR Pass</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 text-[11px]">
              <button
                type="button"
                onClick={() =>
                  onShowToast('Team sheet link copied for squad distribution', 'share')
                }
                className="text-[#6d7770] hover:text-[#064E3B] flex items-center gap-1 font-medium"
              >
                <span className="material-symbols-outlined text-[16px]">share</span> Share Lineup
              </button>
              <button
                type="button"
                onClick={onSwitchToPlayerBookings}
                className="text-[#ba1a1a] hover:underline flex items-center gap-1 font-medium"
              >
                <span className="material-symbols-outlined text-[16px]">manage_accounts</span>{' '}
                Manage Slot
              </button>
            </div>
          </div>

          {/* Add Walk-in Slot Form */}
          <form
            onSubmit={handleConfirmWalkIn}
            className="p-5 rounded-xl bg-white/85 backdrop-blur-2xl shadow-sm flex flex-col gap-4 border border-amber-900/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#064E3B] animate-pulse" />
                <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#059669] text-[11px] font-bold border border-[#059669]/25">
                  Add Walk-in Slot
                </span>
              </div>
              <span className="text-[11px] text-[#D97706] font-semibold px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/20">
                Instant Receipt
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-[11px] text-[#3d4a43] mb-1 font-semibold uppercase tracking-wider">
                  Player / Captain Name
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#6d7770] text-[18px]">
                    person
                  </span>
                  <input
                    ref={walkInInputRef}
                    type="text"
                    required
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F4EFEA]/80 text-[14px] text-[#141e18] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 border border-amber-900/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#3d4a43] mb-1 font-semibold uppercase tracking-wider">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#6d7770] text-[18px]">
                    phone
                  </span>
                  <input
                    type="tel"
                    required
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F4EFEA]/80 text-[14px] text-[#141e18] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 border border-amber-900/10 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#3d4a43] mb-1 font-semibold uppercase tracking-wider">
                    Court
                  </label>
                  <select
                    value={walkInCourt}
                    onChange={(e) => setWalkInCourt(e.target.value as 'court-a' | 'court-b')}
                    className="w-full py-2 px-3 rounded-xl bg-[#F4EFEA]/80 text-[13px] text-[#141e18] focus:outline-none border border-amber-900/10"
                  >
                    <option value="court-a">Court A (5v5)</option>
                    <option value="court-b">Court B (Box)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#3d4a43] mb-1 font-semibold uppercase tracking-wider">
                    Slot Hour
                  </label>
                  <select
                    value={selectedWalkInSlot?.id || ''}
                    onChange={(e) => setWalkInSlotId(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl bg-[#F4EFEA]/80 text-[13px] text-[#141e18] focus:outline-none border border-amber-900/10"
                  >
                    {availableWalkInSlots.length === 0 ? (
                      <option value="">No open slots</option>
                    ) : (
                      availableWalkInSlots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.rangeLabel}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#3d4a43] mb-1.5 font-semibold uppercase tracking-wider">
                  Payment Mode
                </label>
                <div className="grid grid-cols-3 gap-1.5 bg-[#F4EFEA]/80 p-1 rounded-xl border border-amber-900/10">
                  {(
                    [
                      { id: 'cash', label: 'Cash' },
                      { id: 'upi', label: 'UPI / QR' },
                      { id: 'card', label: 'Card POS' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPaymentMode(mode.id)}
                      className={`py-1.5 rounded-lg text-[11px] transition-all ${
                        paymentMode === mode.id
                          ? 'bg-white shadow-xs text-[#064E3B] font-bold border border-[#064E3B]/10'
                          : 'hover:bg-white/50 text-[#6d7770] font-medium'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={availableWalkInSlots.length === 0}
                className="btn-shimmer mt-1 w-full py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white text-[13px] font-bold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] text-[#D1FAE5]">
                  verified
                </span>
                <span>
                  Confirm &amp; Collect ₹
                  {(selectedWalkInSlot?.price || 1200).toLocaleString('en-IN')}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Block Court Modal */}
      {blockModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setBlockModalOpen(false)}
        >
          <form
            onSubmit={handleConfirmBlockSlot}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl flex flex-col gap-4 fade-in-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#064E3B]">Block Slot for Maintenance</h3>
              <button
                type="button"
                onClick={() => setBlockModalOpen(false)}
                className="text-[#6d7770] hover:text-[#141e18]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#3d4a43] mb-1">Select Slot</label>
              <select
                value={blockSlotId}
                onChange={(e) => setBlockSlotId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F4EFEA] text-[13px] font-semibold"
              >
                {courtSlots
                  .filter((s) => s.status !== 'maintenance')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.rangeLabel} ({s.status})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#3d4a43] mb-1">
                Maintenance Reason
              </label>
              <input
                type="text"
                required
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F4EFEA] text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBlockModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#f7f5f2] text-[13px] font-bold text-[#3d4a43]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#ba1a1a] text-white text-[13px] font-bold"
              >
                Block Slot
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Pricing Modal */}
      {pricingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPricingModalOpen(false)}
        >
          <form
            onSubmit={handleUpdatePricing}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl flex flex-col gap-4 fade-in-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#064E3B]">
                Edit Dynamic Rate ({activeCourtId === 'court-a' ? 'Court A' : 'Court B'})
              </h3>
              <button
                type="button"
                onClick={() => setPricingModalOpen(false)}
                className="text-[#6d7770] hover:text-[#141e18]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#3d4a43] mb-1">
                Hourly Rate for Open Slots (₹)
              </label>
              <input
                type="number"
                min={500}
                max={5000}
                step={50}
                value={baseRateInput}
                onChange={(e) => setBaseRateInput(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F4EFEA] text-[15px] font-bold text-[#064E3B] tabular-nums"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPricingModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#f7f5f2] text-[13px] font-bold text-[#3d4a43]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-[13px] font-bold"
              >
                Apply Rate
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Day Report Modal */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl flex flex-col gap-4 fade-in-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#064E3B]">
                Daily Operations Summary
              </h3>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="text-[#6d7770] hover:text-[#141e18]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div className="p-3 rounded-xl bg-[#ECFDF5]">
                <span className="text-[11px] text-[#064E3B] font-bold block">Total Revenue</span>
                <span className="text-[20px] font-extrabold text-[#064E3B] tabular-nums">
                  ₹{totalRevenue.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#FEF3C7]">
                <span className="text-[11px] text-[#D97706] font-bold block">Booked Slots</span>
                <span className="text-[20px] font-extrabold text-[#B45309] tabular-nums">
                  {bookedSlots.length} / {ownerSlots.length}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F4EFEA]">
                <span className="text-[11px] text-[#6d7770] font-bold block">Online UPI/Card</span>
                <span className="text-[16px] font-bold text-[#141e18] tabular-nums">
                  ₹{onlineRevenue.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F4EFEA]">
                <span className="text-[11px] text-[#6d7770] font-bold block">Walk-in Cash</span>
                <span className="text-[16px] font-bold text-[#141e18] tabular-nums">
                  ₹{cashRevenue.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setReportModalOpen(false);
                onShowToast('Day Operations Report exported as CSV', 'file_download');
              }}
              className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white text-[13px] font-bold hover:bg-[#065F46]"
            >
              Export Ledger CSV
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
