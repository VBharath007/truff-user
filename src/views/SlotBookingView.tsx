'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Booking, Turf } from '../types/turf';
import { TurfImage } from '../components/TurfImage';
import type {
  AuthUser,
  SyncBlockedSlot,
  SyncBookingRecord,
  SyncLeaveRecord,
} from '../context/TurfArenaContext';

interface SlotBookingViewProps {
  turf: Turf;
  initialSlotTime?: string;
  syncBookings?: SyncBookingRecord[];
  syncBlockedSlots?: SyncBlockedSlot[];
  syncLeaves?: SyncLeaveRecord[];
  user?: AuthUser | null;
  onOpenAuth?: () => void;
  onOpenOtpVerify?: () => void;
  onBackToArenas: () => void;
  onConfirmBooking: (booking: Booking) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

function buildUpcomingDates() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const base = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return {
      month: months[d.getMonth()],
      day: dd,
      weekday: weekdays[d.getDay()],
      dateStr: `${yyyy}-${mm}-${dd}`,
    };
  });
}

function formatHour12(h: number): string {
  const norm = ((h % 24) + 24) % 24;
  const period = norm >= 12 ? 'PM' : 'AM';
  const disp = norm % 12 === 0 ? 12 : norm % 12;
  return `${String(disp).padStart(2, '0')}:00 ${period}`;
}

function buildDynamicSlotsForPeriod(
  period: 'morning' | 'afternoon' | 'evening',
  openHour: number,
  closeHour: number,
  baseRate: number,
  peakRate: number
) {
  const is247 = openHour === 0 && (closeHour === 24 || closeHour === 0);
  const range =
    period === 'morning'
      ? [6, 7, 8, 9, 10, 11]
      : period === 'afternoon'
      ? [12, 13, 14, 15, 16]
      : [17, 18, 19, 20, 21, 22, 23];

  const validHours = range.filter((h) => {
    if (is247) return true;
    if (closeHour > openHour) return h >= openHour && h < closeHour;
    return h >= openHour || h < closeHour;
  });

  const hoursToRender = validHours.length > 0 ? validHours : range;

  return hoursToRender.map((h) => {
    const isPeak = h >= 18 && h <= 21;
    const price = isPeak ? peakRate : baseRate;
    const start = formatHour12(h);
    const end = formatHour12(h + 1);
    const label =
      h < 9
        ? 'Morning Session'
        : h < 12
        ? 'Daylight Slot'
        : h < 17
        ? 'Afternoon Turf'
        : isPeak
        ? 'Prime Floodlight'
        : 'Night Session';

    return {
      id: `h-${h}`,
      hour: h,
      start,
      full: `${start} – ${end}`,
      status: 'available' as const,
      label,
      hourlyPrice: price,
    };
  });
}

type AddonItem = {
  id: string;
  name: string;
  desc: string;
  price: number;
  defaultChecked: boolean;
};

function checkIsShuttleCourt(turf: Turf): boolean {
  const nameLower = (turf.name || '').toLowerCase();
  return (
    turf.sports.includes('badminton') ||
    nameLower.includes('shuttle') ||
    nameLower.includes('badminton') ||
    nameLower.includes('settel')
  );
}

function getTurfFacilityList(turf: Turf): string[] {
  if (Array.isArray(turf.facilities)) {
    return turf.facilities.map((f) => String(f || '').trim()).filter(Boolean);
  }
  return (turf.amenities || []).map((a) => a.label).filter(Boolean);
}

function getAddonsForTurf(turf: Turf): AddonItem[] {
  const facs = getTurfFacilityList(turf).map((f) => f.toLowerCase());
  if (facs.length === 0) return [];

  const hasAny = (keys: string[]) => facs.some((f) => keys.some((k) => f.includes(k)));
  const isCricketOnly = turf.sports.includes('cricket') && !turf.sports.includes('football');
  const result: AddonItem[] = [];

  if (hasAny(['racket', 'shuttle'])) {
    result.push(
      {
        id: 'shuttles',
        name: 'Yonex Feather Shuttles (Tube of 6)',
        desc: 'Tournament-grade AS-30 goose feather shuttles',
        price: 180,
        defaultChecked: false,
      },
      {
        id: 'rackets',
        name: 'Pro Carbon Rackets (x2)',
        desc: 'Yonex Astrox / Nanoflare strung at 24 lbs + fresh grip',
        price: 150,
        defaultChecked: false,
      }
    );
  }

  if (hasAny(['shoe'])) {
    result.push({
      id: 'shoes',
      name: 'Non-Marking Court Shoes (x2)',
      desc: 'Sanitized gum-sole indoor badminton grip shoes',
      price: 120,
      defaultChecked: false,
    });
  }

  if (hasAny(['stump'])) {
    result.push({
      id: 'stumps',
      name: 'LED Spring Stumps & Bails Set',
      desc: 'Pro box-cricket weighted stump base + bails',
      price: 150,
      defaultChecked: false,
    });
  }

  if (hasAny(['bat'])) {
    result.push({
      id: 'bats',
      name: 'Willow Box-Cricket Bats (x2)',
      desc: 'Grip-taped hard-hitting turf bats',
      price: 200,
      defaultChecked: false,
    });
  }

  if (hasAny(['ball']) && !hasAny(['free ball'])) {
    result.push({
      id: isCricketOnly ? 'cricket-balls' : 'balls',
      name: isCricketOnly ? 'Heavy Tennis Match Balls (x4)' : 'Size 5 Match Balls (x2)',
      desc: isCricketOnly
        ? 'Nivia / Cosco tournament box-cricket balls'
        : 'Nivia Pro FIFA-certified footballs + pressure gauge',
      price: 100,
      defaultChecked: false,
    });
  }

  if (hasAny(['bib'])) {
    result.push({
      id: 'bibs',
      name: 'Pro Team Bibs (Set of 10)',
      desc: '5x Volt Neon & 5x Crimson Red, sanitized',
      price: 150,
      defaultChecked: false,
    });
  }

  if (hasAny(['water', 'chiller', 'cafe', 'drink', 'hydration'])) {
    result.push({
      id: 'hydration',
      name: 'Hydration Chiller Caddy',
      desc: '6x chilled electrolyte bottles & microfibre towels',
      price: 150,
      defaultChecked: false,
    });
  }

  if (hasAny(['locker', 'changing'])) {
    result.push({
      id: 'locker',
      name: 'Locker & Changing Kit',
      desc: 'Private locker access & fresh match towel',
      price: 80,
      defaultChecked: false,
    });
  }

  if (hasAny(['physio'])) {
    result.push({
      id: 'physio',
      name: 'Physio & First-Aid Kit',
      desc: 'Ice spray, crepe wrap & sports recovery pack',
      price: 100,
      defaultChecked: false,
    });
  }

  if (hasAny(['camera'])) {
    result.push({
      id: 'camera',
      name: 'AI 4K Match Recording',
      desc: 'Dual crossbar cameras + instant shareable video link',
      price: 300,
      defaultChecked: false,
    });
  }

  return result;
}

export const SlotBookingView: React.FC<SlotBookingViewProps> = ({
  turf,
  initialSlotTime,
  syncBookings = [],
  syncBlockedSlots = [],
  syncLeaves = [],
  user,
  onOpenAuth,
  onOpenOtpVerify,
  onBackToArenas,
  onConfirmBooking,
  onShowToast,
}) => {
  const DATE_CAROUSEL = useMemo(() => buildUpcomingDates(), []);
  const [secondsLeft, setSecondsLeft] = useState(288); // 04:48
  const [selectedCourtIdx, setSelectedCourtIdx] = useState(0);
  const [selectedDateIdx, setSelectedDateIdx] = useState(0); // Today
  const [duration, setDuration] = useState<60 | 90 | 120>(60);
  const isShuttleCourt = useMemo(() => checkIsShuttleCourt(turf), [turf]);
  // Cricket, Football and standard turfs use strictly per-hour pricing; only Shuttle/Badminton uses per-person pricing.
  const showMemberPricing = isShuttleCourt;
  const availableAddons = useMemo(() => getAddonsForTurf(turf), [turf]);

  const defaultMembers = useMemo(() => {
    if (!showMemberPricing) return 10;
    const rules = turf.pricingRules || [];
    if (rules.length > 0) {
      return [...rules].sort((a, b) => a.membersCount - b.membersCount)[0].membersCount;
    }
    return isShuttleCourt ? 2 : 4;
  }, [showMemberPricing, isShuttleCourt, turf.pricingRules]);
  const [membersCount, setMembersCount] = useState<number>(defaultMembers);

  useEffect(() => {
    setMembersCount(defaultMembers);
  }, [turf.id, defaultMembers]);
  const [timePeriod, setTimePeriod] = useState<'morning' | 'afternoon' | 'evening'>('evening');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');

  useEffect(() => {
    if (user) {
      setCustomerName(user.name);
      setCustomerPhone(user.phone);
    }
  }, [user]);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(() => {
    if (initialSlotTime?.includes('05:00')) return 'h-17';
    if (initialSlotTime?.includes('06:00 PM')) return 'h-18';
    if (initialSlotTime?.includes('08:00 PM')) return 'h-20';
    if (initialSlotTime?.includes('09:00 PM')) return 'h-21';
    return 'h-19';
  });
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  useEffect(() => {
    setSelectedAddons([]);
  }, [turf.id]);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'counter'>('upi');

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const court = turf.courts[selectedCourtIdx] || turf.courts[0];
  const dateObj = DATE_CAROUSEL[selectedDateIdx] || DATE_CAROUSEL[0];
  const rawSlots = useMemo(
    () =>
      buildDynamicSlotsForPeriod(
        timePeriod,
        turf.openHour ?? 6,
        turf.closeHour ?? 23,
        court.pricePerHour,
        court.peakPricePerHour || court.pricePerHour
      ),
    [timePeriod, turf.openHour, turf.closeHour, court.pricePerHour, court.peakPricePerHour]
  );
  const isLeaveDay = syncLeaves.some(
    (l) => l.turfId === turf.id && l.dateStr === dateObj.dateStr
  );
  const slotList = rawSlots.map((slot) => {
    if (isLeaveDay) {
      return { ...slot, status: 'blocked' as const, label: 'Arena Closed' };
    }
    const blocked = syncBlockedSlots.find(
      (b) => b.turfId === turf.id && b.dateStr === dateObj.dateStr && b.hour === slot.hour
    );
    if (blocked) {
      return { ...slot, status: 'blocked' as const, label: blocked.reason || 'Blocked by Owner' };
    }
    const booked = syncBookings.find(
      (b) =>
        b.turfId === turf.id &&
        b.dateStr === dateObj.dateStr &&
        b.status !== 'Cancelled' &&
        b.status !== 'Rejected' &&
        slot.hour >= b.startHour &&
        slot.hour < b.endHour
    );
    if (booked) {
      return { ...slot, status: 'booked' as const, label: `By ${booked.customerName}` };
    }
    return slot;
  });
  const activeSlot =
    slotList.find((s) => s.id === selectedSlotId && s.status === 'available') ||
    slotList.find((s) => s.status === 'available') ||
    slotList[0];

  const durationHours = Math.max(1, Math.round(duration / 60));
  const exactHourRatio = duration / 60;
  const memberPricing = useMemo(() => {
    const rules = turf.pricingRules || [];
    if (!showMemberPricing) {
      return {
        price: Math.round((activeSlot.hourlyPrice * duration) / 60),
        explanation: `Standard court rate (${duration} min)`,
      };
    }

    const exact = rules.find(
      (r) =>
        r.durationHours === durationHours &&
        duration === durationHours * 60 &&
        r.membersCount === membersCount
    );
    if (exact) {
      return {
        price: exact.priceRupees,
        explanation: `Owner rule: ${durationHours} hr · ${membersCount} players`,
      };
    }

    const resolveTier = (
      subset: typeof rules,
      multiplier: number
    ): { price: number; explanation: string } | null => {
      if (subset.length === 0) return null;
      const sortedAsc = [...subset].sort((a, b) => a.membersCount - b.membersCount);
      const durLabel = Number.isInteger(multiplier)
        ? `${multiplier} hr${multiplier > 1 ? 's' : ''}`
        : `${duration} min`;

      const exactMembers = sortedAsc.find((r) => r.membersCount === membersCount);
      if (exactMembers) {
        return {
          price: Math.round(exactMembers.priceRupees * multiplier),
          explanation: `Owner rule (${membersCount} players · ₹${exactMembers.priceRupees}/hr · ${durLabel})`,
        };
      }

      const firstRule = sortedAsc[0];
      if (membersCount < firstRule.membersCount) {
        const perPlayer = firstRule.priceRupees / Math.max(1, firstRule.membersCount);
        return {
          price: Math.max(1, Math.round(perPlayer * membersCount * multiplier)),
          explanation: `${membersCount} players · ₹${Math.round(perPlayer)}/player (from ${firstRule.membersCount}p ₹${firstRule.priceRupees} owner rate)`,
        };
      }

      for (let i = 0; i < sortedAsc.length - 1; i++) {
        const low = sortedAsc[i];
        const high = sortedAsc[i + 1];
        if (membersCount > low.membersCount && membersCount < high.membersCount) {
          const t = (membersCount - low.membersCount) / Math.max(1, high.membersCount - low.membersCount);
          const basePrice = low.priceRupees + t * (high.priceRupees - low.priceRupees);
          return {
            price: Math.round(basePrice * multiplier),
            explanation: `${membersCount} players · ${durLabel} (between ${low.membersCount}p–${high.membersCount}p owner tiers)`,
          };
        }
      }

      const maxRule = sortedAsc[sortedAsc.length - 1];
      const extra = Math.max(0, membersCount - maxRule.membersCount);
      const perHr =
        maxRule.priceRupees + extra * (maxRule.priceRupees / Math.max(1, maxRule.membersCount)) * 0.5;
      return {
        price: Math.round(perHr * multiplier),
        explanation: `Scaled ${durLabel} from ${maxRule.membersCount}-player owner rule (₹${maxRule.priceRupees})`,
      };
    };

    if (duration === durationHours * 60) {
      const durRules = rules.filter((r) => r.durationHours === durationHours);
      const durTier = resolveTier(durRules, 1);
      if (durTier) return durTier;
    }

    const oneHrRules = rules.filter((r) => r.durationHours === 1);
    const oneHrTier = resolveTier(oneHrRules, exactHourRatio);
    if (oneHrTier) return oneHrTier;

    if (rules.length > 0) {
      const sortedDur = [...rules].sort((a, b) => a.durationHours - b.durationHours);
      const refDur = Math.max(1, sortedDur[0].durationHours);
      const fallbackTier = resolveTier(
        rules.filter((r) => r.durationHours === refDur),
        exactHourRatio / refDur
      );
      if (fallbackTier) return fallbackTier;
    }

    const standardShuttlePlayers = 4;
    const baseForDuration = (activeSlot.hourlyPrice * duration) / 60;
    if (membersCount === standardShuttlePlayers) {
      return {
        price: Math.round(baseForDuration),
        explanation: `Standard shuttle rate (${membersCount} players)`,
      };
    }
    const perPlayer = baseForDuration / standardShuttlePlayers;
    const adjusted =
      membersCount < standardShuttlePlayers
        ? Math.max(1, Math.round(perPlayer * membersCount))
        : Math.round(
            baseForDuration + (membersCount - standardShuttlePlayers) * perPlayer * 0.5
          );
    return {
      price: adjusted,
      explanation: `${membersCount} players · ₹${Math.round(activeSlot.hourlyPrice / standardShuttlePlayers)}/player/hr`,
    };
  }, [isShuttleCourt, turf.pricingRules, durationHours, exactHourRatio, duration, membersCount, activeSlot.hourlyPrice]);

  const baseHourlyPrice = activeSlot.hourlyPrice;
  const pitchFee = memberPricing.price;
  const addonsFee = availableAddons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const totalPayable = Math.max(0, pitchFee + addonsFee);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmPay = () => {
    const paymentLabel =
      paymentMethod === 'upi'
        ? 'Instant UPI AutoPay'
        : paymentMethod === 'card'
        ? 'Credit / Debit Card'
        : 'Pay at Arena Clubhouse';

    const newBooking: Booking = {
      id: `TA${Math.floor(1040 + Math.random() * 900)}`,
      turfId: turf.id,
      turfName: `${turf.name} • ${court.shortName}`,
      courtName: court.name,
      pitchType: court.sportType,
      sportLabel: turf.tags[0] || '5v5 Football',
      badgeText: 'Floodlights On',
      location: turf.location,
      dateLabel: `${dateObj.weekday}, ${dateObj.month} ${dateObj.day}`,
      timeSlot: activeSlot.full,
      durationMinutes: duration,
      totalPaid: totalPayable,
      paymentMethod: paymentLabel,
      status: 'upcoming',
      image: turf.image,
      addons: availableAddons.filter((a) => selectedAddons.includes(a.id)).map((a) => a.name),
      dateStr: dateObj.dateStr,
      startHour: activeSlot.hour,
      durationHours: Math.max(1, Math.round(duration / 60)),
      membersCount,
      customerName: customerName.trim() || 'Arun Kumar',
      customerPhone: customerPhone.trim() || '+91 98421 23456',
    };

    onConfirmBooking(newBooking);
  };

  return (
    <div className="flex flex-col w-full fade-in-up">
      {/* Top Utility Context Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2 text-[#3d4a43] text-[12px]">
          <button
            type="button"
            onClick={onBackToArenas}
            className="flex items-center gap-1 hover:text-[#064E3B] font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Back to Arenas</span>
          </button>
          <span className="text-[#bfc9c3]">•</span>
          <span className="text-[#064E3B] font-bold">
            Step 2: Reserve Pitch Slot &amp; Instant Checkout
          </span>
        </div>

        {/* Live Hold Active Timer */}
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F4EFEA]/90 shadow-sm border border-[#D4AF37]/30">
          <span className="w-2 h-2 rounded-full bg-[#064E3B]" />
          <span className="text-[11px] uppercase tracking-wider text-[#064E3B] font-bold">
            Hold Active:
          </span>
          <span
            className={`text-[18px] font-extrabold tracking-tight tabular-nums ${
              secondsLeft === 0 ? 'text-[#ba1a1a]' : 'text-[#064E3B]'
            }`}
          >
            {mins}:{secs}
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#D97706] text-[10px] uppercase font-bold">
            High Demand
          </span>
        </div>
      </div>

      {/* Venue Identity Header */}
      <div className="relative overflow-hidden rounded-xl bg-white/85 backdrop-blur-2xl p-4 shadow-md mb-6 border border-amber-900/10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-sm shrink-0">
              <TurfImage
                src={turf.image}
                alt={turf.name}
                fallbackTitle={turf.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-1 left-1 bg-[#064E3B]/90 text-[#FEF3C7] text-[9px] font-bold px-1 rounded uppercase">
                4G
              </span>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[22px] sm:text-[24px] text-[#064E3B] font-extrabold tracking-tight">
                  {turf.name} • {court.shortName}
                </h1>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#064E3B] text-[11px] font-semibold">
                  <span
                    className="material-symbols-outlined text-[13px] text-[#F59E0B]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span className="tabular-nums">
                    {turf.rating} ({turf.reviewCount} reviews)
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#3d4a43]">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-[#064E3B]">
                    location_on
                  </span>
                  <span>{turf.location}</span>
                </span>
                <span className="text-[#bfc9c3]">•</span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-[#D97706]">
                    sports_soccer
                  </span>
                  <span>{court.sportType}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Court Switcher */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F4EFEA]/80 overflow-x-auto max-w-full">
            {turf.courts.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCourtIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-[12px] transition-colors whitespace-nowrap ${
                  idx === selectedCourtIdx
                    ? 'bg-[#064E3B] text-white font-bold shadow-sm'
                    : 'text-[#3d4a43] hover:text-[#064E3B] hover:bg-white/60 font-semibold'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 12-Col Split */}
      <div className="grid grid-cols-12 gap-6 items-start">
        {/* LEFT 7-COL */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          {/* Date Strip Carousel (Liquid Glass) */}
          <section className="rounded-2xl bg-white/55 backdrop-blur-2xl p-4 shadow-[0_12px_36px_-8px_rgba(6,78,59,0.12),inset_0_1px_1px_rgba(255,255,255,0.95)] border border-white/80">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#064E3B] text-[20px]">
                  calendar_today
                </span>
                <h2 className="text-[20px] text-[#064E3B] font-bold">Select Date</h2>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#3d4a43] font-medium">Duration:</span>
                <div className="inline-flex p-0.5 rounded-xl bg-white/60 backdrop-blur-xl border border-white/85 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] text-[11px] font-semibold">
                  {([60, 90, 120] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDuration(d)}
                      className={`px-2.5 py-1 rounded-lg transition-all tabular-nums ${
                        duration === d
                          ? 'bg-gradient-to-br from-[#064E3B] to-[#059669] text-white shadow-md shadow-emerald-900/25 font-bold border border-emerald-300/40'
                          : 'text-[#3d4a43] hover:text-[#064E3B] hover:bg-white/60'
                      }`}
                    >
                      {d} min
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {DATE_CAROUSEL.map((d, idx) => {
                const isSelected = idx === selectedDateIdx;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setSelectedDateIdx(idx)}
                    className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-200 backdrop-blur-xl ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#059669] text-white shadow-[0_10px_24px_-6px_rgba(5,150,105,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)] ring-2 ring-[#D4AF37]/50 -translate-y-0.5 border border-emerald-300/40'
                        : 'bg-white/60 hover:bg-white/85 text-[#141e18] border border-white/85 shadow-[0_4px_12px_-4px_rgba(6,78,59,0.06),inset_0_1px_1px_rgba(255,255,255,0.95)]'
                    }`}
                  >
                    <span
                      className={`text-[11px] uppercase font-bold ${
                        isSelected ? 'text-[#FEF3C7]' : 'text-[#3d4a43]'
                      }`}
                    >
                      {d.month}
                    </span>
                    <span className="text-[18px] font-extrabold my-0.5 tabular-nums">{d.day}</span>
                    <span
                      className={`text-[10px] uppercase font-semibold ${
                        isSelected ? 'text-[#D1FAE5]' : 'text-[#6d7770]'
                      }`}
                    >
                      {d.weekday}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Players / Members Count — Owner Pricing Rules or Shuttle Courts */}
            {showMemberPricing && (
              <div className="mt-3 pt-3 border-t border-amber-900/10 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-col">
                  <span className="text-[12px] font-bold text-[#064E3B] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[17px]">groups</span>
                    <span>
                      {isShuttleCourt
                        ? 'Shuttle Players / Members Count'
                        : 'Players / Members Count'}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#3d4a43] font-medium">
                    {memberPricing.explanation}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {Array.from(
                    new Set([
                      ...(turf.pricingRules || []).map((r) => r.membersCount),
                      2,
                      4,
                      5,
                    ])
                  )
                    .sort((a, b) => a - b)
                    .slice(0, 4)
                    .map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setMembersCount(cnt)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all tabular-nums ${
                          membersCount === cnt
                            ? 'bg-gradient-to-r from-[#064E3B] to-[#059669] text-white shadow-sm'
                            : 'bg-white/70 border border-white/90 text-[#3d4a43] hover:text-[#064E3B]'
                        }`}
                      >
                        {cnt} Players
                      </button>
                    ))}

                  <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white/70 border border-white/90 shadow-xs">
                    <button
                      type="button"
                      aria-label="Decrease players"
                      onClick={() => setMembersCount((c) => Math.max(1, c - 1))}
                      className="w-7 h-7 rounded-lg bg-[#F4EFEA] hover:bg-[#064E3B] hover:text-white text-[#064E3B] font-extrabold text-[14px] transition-colors"
                    >
                      −
                    </button>
                    <span className="px-2 text-[13px] font-extrabold text-[#064E3B] tabular-nums min-w-[24px] text-center">
                      {membersCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase players"
                      onClick={() => setMembersCount((c) => Math.min(12, c + 1))}
                      className="w-7 h-7 rounded-lg bg-[#F4EFEA] hover:bg-[#064E3B] hover:text-white text-[#064E3B] font-extrabold text-[14px] transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Time of Day & Time Slot Matrix (Liquid Glass) */}
          <section className="rounded-2xl bg-white/55 backdrop-blur-2xl p-4 shadow-[0_12px_36px_-8px_rgba(6,78,59,0.12),inset_0_1px_1px_rgba(255,255,255,0.95)] border border-white/80">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/55 backdrop-blur-xl border border-white/85 shadow-[inset_0_1px_2px_rgba(6,78,59,0.06)] mb-4">
              <button
                type="button"
                onClick={() => {
                  setTimePeriod('morning');
                  setSelectedSlotId('h-6');
                }}
                className={`flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-[11.5px] sm:text-[12px] transition-all ${
                  timePeriod === 'morning'
                    ? 'bg-gradient-to-r from-[#064E3B] to-[#059669] text-white font-bold shadow-[0_6px_16px_-4px_rgba(5,150,105,0.4),inset_0_1px_1px_rgba(255,255,255,0.35)]'
                    : 'text-[#3d4a43] hover:text-[#064E3B] hover:bg-white/60 font-semibold'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] sm:text-[18px]">wb_sunny</span>
                <span className="truncate">Morning</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimePeriod('afternoon');
                  setSelectedSlotId('h-12');
                }}
                className={`flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-[11.5px] sm:text-[12px] transition-all ${
                  timePeriod === 'afternoon'
                    ? 'bg-gradient-to-r from-[#064E3B] to-[#059669] text-white font-bold shadow-[0_6px_16px_-4px_rgba(5,150,105,0.4),inset_0_1px_1px_rgba(255,255,255,0.35)]'
                    : 'text-[#3d4a43] hover:text-[#064E3B] hover:bg-white/60 font-semibold'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] sm:text-[18px]">light_mode</span>
                <span className="truncate">Afternoon</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimePeriod('evening');
                  setSelectedSlotId('h-19');
                }}
                className={`flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-[11.5px] sm:text-[12px] transition-all ${
                  timePeriod === 'evening'
                    ? 'bg-gradient-to-r from-[#064E3B] to-[#059669] text-white font-bold shadow-[0_6px_16px_-4px_rgba(5,150,105,0.4),inset_0_1px_1px_rgba(255,255,255,0.35)]'
                    : 'text-[#3d4a43] hover:text-[#064E3B] hover:bg-white/60 font-semibold'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] sm:text-[18px] text-[#FEF3C7]">
                  nightlight
                </span>
                <span className="truncate">Evening</span>
                <span className="hidden sm:inline px-1.5 py-0.5 rounded-full bg-[#D97706] text-white text-[9px] font-extrabold uppercase">
                  Peak
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] text-[#064E3B] font-bold">Choose a Time Slot</h3>
              <span className="text-[11px] text-[#3d4a43]">
                {timePeriod === 'evening' ? 'Prime Floodlight Sessions' : 'Natural Daylight Sessions'}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mb-4">
              {slotList.map((slot) => {
                const slotDisplayPrice = Math.round((slot.hourlyPrice * duration) / 60);

                if (slot.status === 'booked') {
                  return (
                    <div
                      key={slot.id}
                      className="flex flex-col p-3 rounded-xl bg-[#efeeeb]/60 opacity-60 cursor-not-allowed text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[16px] text-[#141e18] font-semibold line-through tabular-nums">
                          {slot.start}
                        </span>
                        <span className="material-symbols-outlined text-[16px] text-[#6d7770]">
                          lock
                        </span>
                      </div>
                      <span className="text-[11px] text-[#6d7770] mt-0.5 font-medium">Booked</span>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#bfc9c3]/30">
                        <span className="text-[11px] text-[#6d7770]">{slot.label}</span>
                        <span className="text-[14px] text-[#6d7770] font-semibold tabular-nums">
                          ₹{slotDisplayPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  );
                }

                if (slot.status === 'blocked') {
                  return (
                    <div
                      key={slot.id}
                      className="flex flex-col p-3 rounded-xl bg-[#e1ded9]/60 opacity-65 cursor-not-allowed text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[16px] text-[#3d4a43] font-semibold tabular-nums">
                          {slot.start}
                        </span>
                        <span className="material-symbols-outlined text-[16px] text-[#B45309]">
                          build
                        </span>
                      </div>
                      <span className="text-[11px] text-[#B45309] mt-0.5 font-medium">Blocked</span>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#bfc9c3]/30">
                        <span className="text-[11px] text-[#6d7770] truncate">{slot.label}</span>
                        <span className="text-[14px] text-[#6d7770] font-semibold">—</span>
                      </div>
                    </div>
                  );
                }

                const isSelected = activeSlot.id === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`flex flex-col p-3 rounded-2xl text-left transition-all duration-200 backdrop-blur-xl ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#059669] text-white shadow-[0_12px_28px_-6px_rgba(6,78,59,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)] -translate-y-0.5 ring-2 ring-[#D4AF37]/70 border border-emerald-300/50'
                        : 'bg-white/65 hover:bg-white/90 border border-white/90 shadow-[0_6px_18px_-6px_rgba(6,78,59,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] hover:-translate-y-0.5 hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[16px] font-extrabold tabular-nums ${
                          isSelected ? 'text-white' : 'text-[#064E3B]'
                        }`}
                      >
                        {slot.start}
                      </span>
                      {isSelected ? (
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#D4AF37] text-[#064E3B]">
                          <span className="material-symbols-outlined text-[14px] font-bold">
                            check
                          </span>
                        </span>
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#065F46]" />
                      )}
                    </div>
                    <span
                      className={`text-[11px] mt-0.5 font-medium ${
                        isSelected ? 'text-[#D1FAE5] font-semibold' : 'text-[#3d4a43]'
                      }`}
                    >
                      {isSelected ? 'Selected Slot' : 'Available'}
                    </span>
                    <div
                      className={`flex items-center justify-between mt-2 pt-2 border-t ${
                        isSelected ? 'border-white/20' : 'border-[#bfc9c3]/30'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-semibold ${
                          isSelected ? 'text-[#FEF3C7]' : 'text-[#6d7770]'
                        }`}
                      >
                        {slot.label}
                      </span>
                      <span
                        className={`text-[15px] font-extrabold tabular-nums ${
                          isSelected ? 'text-[#D4AF37]' : 'text-[#064E3B]'
                        }`}
                      >
                        ₹{slotDisplayPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F4EFEA]/70 text-[#3d4a43] text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white shadow-xs" />
                <span>Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#e1ded9]" />
                <span>Booked (Reserved)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#064E3B]" />
                <span className="text-[#064E3B] font-bold">Selected</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-100" />
                <span>Blocked (Maintenance)</span>
              </div>
            </div>
          </section>

          {/* Owner Verified Facilities (only shown when Owner configured facilities) */}
          {getTurfFacilityList(turf).length > 0 && (
            <section className="rounded-xl bg-white/85 backdrop-blur-2xl p-4 shadow-sm border border-amber-900/10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#064E3B] text-[20px]">
                    verified
                  </span>
                  <h3 className="text-[18px] text-[#064E3B] font-bold">
                    Available Facilities (Owner Verified)
                  </h3>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {getTurfFacilityList(turf).map((facility) => (
                  <span
                    key={facility}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECFDF5] text-[#064E3B] text-[12px] font-bold border border-[#064E3B]/15"
                  >
                    <span className="material-symbols-outlined text-[15px]">check_circle</span>
                    <span>{facility}</span>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Add-on Amenities & Match Gear (strictly derived from Owner Facilities, unchecked by default) */}
          {availableAddons.length > 0 && (
            <section className="rounded-xl bg-white/85 backdrop-blur-2xl p-4 shadow-sm border border-amber-900/10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#D97706] text-[20px]">
                    sports
                  </span>
                  <h3 className="text-[20px] text-[#064E3B] font-bold">
                    Add-on Amenities &amp; Match Gear
                  </h3>
                </div>
                <span className="text-[11px] text-[#3d4a43] font-semibold">
                  Optional locker pickup
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {availableAddons.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-start gap-2.5 p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                        checked
                          ? 'bg-[#ECFDF5]/70 border-[#064E3B]/30'
                          : 'bg-[#F4EFEA]/60 hover:bg-[#F4EFEA] border-transparent'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="mt-0.5 rounded text-[#064E3B] focus:ring-[#065F46] h-4 w-4"
                      />
                      <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-bold text-[#141e18]">{addon.name}</span>
                          <span className="text-[14px] text-[#064E3B] font-extrabold tabular-nums">
                            +₹{addon.price}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#3d4a43]">{addon.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* RIGHT 5-COL: Sticky Checkout */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
          <section className="rounded-xl bg-white/90 backdrop-blur-2xl p-4 sm:p-5 shadow-md border border-amber-900/10">
            <div className="flex items-center justify-between pb-3 border-b border-[#F4EFEA]">
              <div>
                <h2 className="text-[20px] text-[#064E3B] font-bold">Booking Review</h2>
                <p className="text-[11px] text-[#3d4a43]">
                  Instant confirmation to your WhatsApp
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#064E3B] text-[11px] font-bold">
                <span className="material-symbols-outlined text-[15px] text-[#D4AF37]">
                  verified
                </span>
                <span>Instant Slot Hold</span>
              </span>
            </div>

            {/* Venue Summary Capsule */}
            <div className="flex gap-3 my-3 p-2.5 rounded-xl bg-[#F4EFEA]/60">
              <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                <TurfImage
                  src={turf.image}
                  alt={turf.name}
                  fallbackTitle={turf.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between flex-1 min-w-0">
                <div>
                  <span className="text-[14px] font-bold text-[#064E3B] block truncate">
                    {turf.name} • {court.shortName}
                  </span>
                  <span className="text-[11px] text-[#3d4a43] block truncate">{turf.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#065F46] font-bold tabular-nums">
                  <span className="material-symbols-outlined text-[15px]">event</span>
                  <span>
                    {dateObj.weekday}, {dateObj.month} {dateObj.day} • {activeSlot.full} (
                    {duration} min)
                  </span>
                </div>
              </div>
            </div>

            {/* Player Details (Synced to Owner Portal) */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6d7770] mb-1">
                  Player Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4EFEA]/70 border border-amber-900/15 text-[12px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6d7770] mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98421 23456"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4EFEA]/70 border border-amber-900/15 text-[12px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="my-3">
              <label className="text-[12px] font-bold text-[#064E3B] block mb-1.5">
                Select Payment Method
              </label>
              <div className="flex flex-col gap-1.5">
                {[
                  {
                    id: 'upi' as const,
                    title: 'Instant UPI AutoPay',
                    sub: 'Google Pay, PhonePe, Paytm, CRED UPI',
                    badge: '0% Fee',
                    icon: 'qr_code_scanner',
                  },
                  {
                    id: 'card' as const,
                    title: 'Credit / Debit Card',
                    sub: 'Visa, Mastercard, RuPay & Diners Club',
                    icon: 'credit_card',
                  },
                  {
                    id: 'counter' as const,
                    title: 'Pay at Arena Clubhouse',
                    sub: 'Pay via UPI/Cash 15m before kickoff',
                    icon: 'storefront',
                  },
                ].map((pm) => {
                  const active = paymentMethod === pm.id;
                  return (
                    <label
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                        active
                          ? 'bg-white ring-2 ring-[#064E3B] shadow-xs'
                          : 'bg-[#F4EFEA]/70 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="payment_method"
                          checked={active}
                          onChange={() => setPaymentMethod(pm.id)}
                          className="text-[#064E3B] focus:ring-[#065F46] h-4 w-4"
                        />
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12px] font-bold text-[#141e18]">{pm.title}</span>
                            {pm.badge && (
                              <span className="px-1.5 py-0.5 rounded bg-[#D1FAE5] text-[#064E3B] text-[9px] font-bold uppercase">
                                {pm.badge}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#3d4a43]">{pm.sub}</span>
                        </div>
                      </div>
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          active ? 'text-[#064E3B]' : 'text-[#6d7770]'
                        }`}
                      >
                        {pm.icon}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Pricing Breakdown */}
            <div className="space-y-1.5 py-3 border-t border-[#F4EFEA] text-[13px] tabular-nums">
              <div className="flex items-center justify-between text-[#3d4a43]">
                <span>
                  {court.shortName} Pitch Fee ({duration} min)
                </span>
                <span className="font-bold text-[#141e18]">
                  ₹{pitchFee.toLocaleString('en-IN')}.00
                </span>
              </div>
              {availableAddons.length > 0 && (
                <div className="flex items-center justify-between text-[#3d4a43]">
                  <span>Selected Gear &amp; Amenities</span>
                  <span className="font-bold text-[#141e18]">
                    +₹{addonsFee.toLocaleString('en-IN')}.00
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-[#3d4a43]">
                <span>Floodlight &amp; Pavilion Surcharge</span>
                <span className="text-[#065F46] font-bold">FREE (Waived)</span>
              </div>
              <div className="flex items-center justify-between text-[#3d4a43]">
                <span>Arena Platform Fee</span>
                <span className="text-[#065F46] font-bold">₹0.00</span>
              </div>
            </div>

            {/* Total Payable */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#ECFDF5] my-2">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#064E3B] font-bold block">
                  Total Payable
                </span>
                <span className="text-[11px] text-[#3d4a43]">Inclusive of GST</span>
              </div>
              <span className="text-[26px] text-[#064E3B] font-extrabold tabular-nums">
                ₹{totalPayable.toLocaleString('en-IN')}
              </span>
            </div>

            {!user ? (
              <div className="p-3.5 rounded-xl bg-[#FEF3C7]/80 border border-amber-300 text-[#92400e] text-[12px] font-semibold flex items-center justify-between gap-2 mb-2">
                <span>Sign in required to book this turf.</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-3 py-1 rounded-lg bg-[#064E3B] text-white text-[11px] font-bold shrink-0"
                >
                  Sign In
                </button>
              </div>
            ) : !user.phoneVerified ? (
              <div className="p-3.5 rounded-xl bg-[#FEF3C7]/80 border border-amber-300 text-[#92400e] text-[12px] font-semibold flex items-center justify-between gap-2 mb-2">
                <span>Verify your mobile ({user.phone}) via OTP before booking.</span>
                <button
                  type="button"
                  onClick={onOpenOtpVerify}
                  className="px-3 py-1 rounded-lg bg-[#D97706] text-white text-[11px] font-bold shrink-0"
                >
                  Verify OTP
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  onOpenAuth?.();
                  return;
                }
                if (!user.phoneVerified) {
                  onOpenOtpVerify?.();
                  return;
                }
                handleConfirmPay();
              }}
              className="btn-shimmer w-full mt-2 py-3.5 px-4 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-white text-[14px] font-bold shadow-lg shadow-emerald-950/25 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[18px] text-[#FEF3C7]">lock</span>
              <span className="tabular-nums">
                {!user
                  ? 'Sign In / Sign Up to Book'
                  : !user.phoneVerified
                  ? 'Verify Mobile via OTP to Book'
                  : `Pay ₹${totalPayable.toLocaleString('en-IN')} & Confirm Slot`}
              </span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>

            <div className="grid grid-cols-2 gap-2 mt-4 pt-2 border-t border-[#F4EFEA] text-center">
              <div className="flex items-center justify-center gap-1 text-[11px] text-[#3d4a43]">
                <span className="material-symbols-outlined text-[#065F46] text-[15px]">
                  verified_user
                </span>
                <span>256-Bit SSL Encrypted</span>
              </div>
              <div className="flex items-center justify-center gap-1 text-[11px] text-[#3d4a43]">
                <span className="material-symbols-outlined text-[#D97706] text-[15px]">
                  update
                </span>
                <span>Free Cancel up to 2 hrs</span>
              </div>
            </div>
          </section>

          <div className="p-3 rounded-xl bg-[#f7f5f2]/70 flex items-start gap-2 text-[#3d4a43]">
            <span className="material-symbols-outlined text-[#064E3B] text-[18px] mt-0.5">
              info
            </span>
            <div className="flex flex-col text-[11px] leading-relaxed">
              <span className="font-bold text-[#064E3B]">Guaranteed Turf Policy</span>
              <span>
                Reschedule or cancel free of penalty up to 2 hours before match kickoff. Immediate
                refund back to original source.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
