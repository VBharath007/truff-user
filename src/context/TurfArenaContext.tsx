'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  INITIAL_BOOKINGS,
  INITIAL_CLUB_FIXTURES,
  INITIAL_CLUBS,
  INITIAL_OWNER_SLOTS,
  INITIAL_TURFS,
} from '@/data/mockData';
import {
  Booking,
  Club,
  ClubFixture,
  OwnerSlot,
  SportCategory,
  ToastMessage,
  Turf,
  TurfAmenity,
} from '@/types/turf';
import {
  cancelBookingInFirestore,
  createBookingInFirestore,
  fetchRailwaySyncState,
  firebaseCustomerLogin,
  firebaseCustomerLogout,
  firebaseCustomerSignup,
  firebaseCustomerUpdateProfile,
  markCustomerPhoneVerifiedInFirestore,
  subscribeCustomerAuth,
  subscribeWebFirestoreSync,
} from '@/lib/firebase-turf';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  city: 'Madurai' | 'Bengaluru';
  defaultSport: string;
  avatarUrl?: string;
  createdAt: string;
}

export type AuthModalMode = 'login' | 'signup' | 'otp';

export interface SyncBookingRecord {
  id: string;
  turfId: string;
  dateStr: string;
  startHour: number;
  endHour: number;
  status: string;
  customerName: string;
}

export interface SyncBlockedSlot {
  turfId: string;
  dateStr: string;
  hour: number;
  reason?: string;
}

export interface SyncLeaveRecord {
  turfId: string;
  dateStr: string;
  reason?: string;
}

function mapFacilityToAmenity(fac: string): TurfAmenity {
  const lower = fac.toLowerCase();
  if (lower.includes('led') || lower.includes('floodlight')) {
    return { icon: 'light', label: fac, sublabel: '600 Lux Mast', highlight: true };
  }
  if (lower.includes('locker')) {
    return { icon: 'lock', label: fac, sublabel: 'Digital Lockers' };
  }
  if (lower.includes('physio') || lower.includes('first aid')) {
    return { icon: 'medical_services', label: fac, sublabel: 'First Aid Onsite' };
  }
  if (lower.includes('parking') || lower.includes('valet')) {
    return { icon: 'local_parking', label: fac, sublabel: '40 Cars' };
  }
  if (lower.includes('ball') || lower.includes('fifa')) {
    return { icon: 'sports_soccer', label: fac, sublabel: 'Included' };
  }
  if (lower.includes('gallery') || lower.includes('seating') || lower.includes('dugout')) {
    return { icon: 'weekend', label: fac, sublabel: 'Spectator Stands' };
  }
  if (lower.includes('shower') || lower.includes('changing') || lower.includes('dressing')) {
    return { icon: 'shower', label: fac, sublabel: 'Clean & Sanitized', highlight: true };
  }
  if (lower.includes('cafe') || lower.includes('water')) {
    return { icon: 'local_cafe', label: fac, sublabel: 'Chilled Hydration' };
  }
  return { icon: 'verified', label: fac, sublabel: 'Included' };
}

function formatOpenLabel(openHour: number, closeHour: number): string {
  if (openHour === 0 && (closeHour === 24 || closeHour === 0)) return 'Open 24 Hours';
  if (closeHour === 24) return 'Open Till Midnight';
  const period = closeHour >= 12 ? 'PM' : 'AM';
  const h = closeHour % 12 === 0 ? 12 : closeHour % 12;
  return `Open till ${h} ${period}`;
}

function mapSyncTurfToWebTurf(st: any, idx: number): Turf {
  const sportLower = (st.sport || 'football').toLowerCase();
  const nameLower = (st.name || '').toLowerCase();
  const isShuttle =
    sportLower.includes('badminton') ||
    sportLower.includes('shuttle') ||
    nameLower.includes('shuttle') ||
    nameLower.includes('badminton') ||
    nameLower.includes('settel');
  const sports: SportCategory[] = sportLower.includes('cricket')
    ? ['cricket', 'multisport']
    : isShuttle
    ? ['badminton']
    : sportLower.includes('tennis') || sportLower.includes('pickle')
    ? ['pickleball']
    : ['football', 'multisport'];

  const rawTags: string[] = Array.isArray(st.tags) ? st.tags : [];
  const hasFootballDefaults = rawTags.some(
    (t) => t.toLowerCase().includes('5-a-side') || t.toLowerCase().includes('box cricket')
  );
  const resolvedTags = isShuttle
    ? rawTags.length > 0 && !hasFootballDefaults
      ? rawTags
      : ['Synthetic BWF Court', 'Singles & Doubles', 'Member-Based Pricing', 'Anti-Glare LED']
    : rawTags.length > 0
    ? rawTags
    : [`${st.sport || 'Football'} Arena`, 'Floodlit Play'];

  const baseRate = Number(st.defaultHourlyRate) || 1200;
  const peakRate = Number(st.peakPricePerHour) || Math.round(baseRate * 1.15);
  const mainImg =
    (Array.isArray(st.images) && st.images[0]) ||
    'https://images.unsplash.com/photo-1529900241929-5ed53a0f33dd?auto=format&fit=crop&w=1200&q=80';
  const city = st.location?.city === 'Bengaluru' ? 'Bengaluru' : 'Madurai';
  const area = st.location?.area || 'KK Nagar';
  const managerName = st.manager?.name || 'Vikram (Director)';
  const initials = managerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w: string) => w[0]?.toUpperCase() || '')
    .join('') || 'TA';

  return {
    id: st.id,
    name: st.name,
    subtitle: st.subtitle || `Tournament Ready · ${st.sport || 'Football'}`,
    location: `${area}, ${city}`,
    city,
    zone: area,
    distanceKm: st.location?.distanceKm ?? 1.8,
    driveMins: st.location?.driveMins ?? 6,
    rating: 4.9,
    reviewCount: 420,
    pricePerHour: baseRate,
    peakPricePerHour: peakRate,
    badge: st.badge || 'Verified Listing',
    urgencyTag: '8 Slots Left Today',
    surfaceTag:
      st.surfaceTag ||
      (isShuttle ? 'Yonex BWF Synthetic Court' : 'High Performance All-Weather AstroTurf'),
    discountOffer: st.discountOffer || '15% OFF for morning matches',
    parkingNote: st.location?.parkingNote || 'Free Valet & Bike Stand',
    description: st.description,
    googleMapsUrl: st.location?.googleMapsUrl,
    sports,
    tags: resolvedTags,
    amenities:
      Array.isArray(st.facilities) && st.facilities.length > 0
        ? st.facilities.map(mapFacilityToAmenity)
        : [
            { icon: 'light', label: 'Pro LED', sublabel: '600 Lux Mast', highlight: true },
            { icon: 'local_parking', label: 'Valet Parking', sublabel: '40 Cars' },
          ],
    openLabel: formatOpenLabel(st.operatingHours?.openHour ?? 6, st.operatingHours?.closeHour ?? 23),
    openHour: st.operatingHours?.openHour ?? 6,
    closeHour: st.operatingHours?.closeHour ?? 23,
    image: mainImg,
    gallery:
      Array.isArray(st.gallery) && st.gallery.length > 0
        ? st.gallery
        : [
            { src: mainImg, alt: `${st.name} Main Pitch`, thumbLabel: 'Main Pitch' },
            {
              src: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
              alt: 'Aerial View',
              thumbLabel: 'Aerial',
            },
          ],
    mapPosition: { top: `${32 + (idx % 4) * 12}%`, left: `${28 + (idx % 3) * 18}%` },
    courts: [
      {
        id: `${st.id}-c1`,
        name: `Court A • ${st.sport || 'Football'}`,
        shortName: 'Court A',
        sportType: st.surfaceTag || `${st.sport || 'Football'} Turf`,
        pricePerHour: baseRate,
        peakPricePerHour: peakRate,
      },
    ],
    specs: st.specs || {
      dimensions: '130 × 85 ft',
      dimensionsSub: '7v7 Full Tournament',
      pileHeight: '55 mm',
      pileHeightSub: 'FIFA Quality Pro Yarn',
      lightingLux: '600 Lux',
      lightingSub: 'Broadcast Grade LED',
      infillCushion: '15 mm',
      infillSub: 'Pro ShockPad Underlay',
    },
    manager: {
      initials,
      name: managerName,
      responseTime: st.manager?.responseTime || 'Replies within 4 mins',
    },
    pricingRules: Array.isArray(st.pricingRules) ? st.pricingRules : [],
  };
}

interface TurfArenaContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalMode: AuthModalMode;
  setAuthModalMode: (mode: AuthModalMode) => void;
  openAuthModal: (mode?: AuthModalMode) => void;
  devOtpPreview: string | null;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signup: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    city: 'Madurai' | 'Bengaluru';
  }) => Promise<{ ok: boolean; error?: string }>;
  sendOtp: (phone?: string) => Promise<{ ok: boolean; error?: string }>;
  verifyOtp: (otp: string) => Promise<{ ok: boolean; error?: string }>;
  verifyFirebasePhoneToken: (idToken: string) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (data: {
    name: string;
    phone: string;
    city: 'Madurai' | 'Bengaluru';
    defaultSport: string;
    avatarUrl?: string;
    newPassword?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  turfs: Turf[];
  refreshSyncDb: () => Promise<void>;
  syncBookings: SyncBookingRecord[];
  syncBlockedSlots: SyncBlockedSlot[];
  syncLeaves: SyncLeaveRecord[];
  selectedTurfId: string;
  setSelectedTurfId: (id: string) => void;
  prefilledSlotTime?: string;
  favoriteIds: string[];
  toggleFavorite: (turfId: string) => void;
  bookings: Booking[];
  upcomingCount: number;
  clubs: Club[];
  createClub: (club: Club) => void;
  clubFixtures: ClubFixture[];
  toggleRsvp: (fixtureId: string) => void;
  ownerSlots: OwnerSlot[];
  setOwnerSlots: React.Dispatch<React.SetStateAction<OwnerSlot[]>>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedZone: string;
  setSelectedZone: (zone: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  defaultSport: SportCategory;
  setDefaultSport: (sport: SportCategory) => void;
  // Route navigation helpers
  openArena: (turfId: string) => void;
  openSlotBooking: (turfId: string, slotTime?: string) => void;
  confirmBooking: (newBooking: Booking) => void;
  bookClubSlot: (arenaName: string) => void;
  // Shared modals
  qrBooking: Booking | null;
  setQrBooking: (b: Booking | null) => void;
  policyOpen: boolean;
  setPolicyOpen: (open: boolean) => void;
  cancelTargetBooking: Booking | null;
  setCancelTargetBooking: (b: Booking | null) => void;
  confirmCancelBooking: (bookingId: string) => void;
  activeClubhouse: Club | null;
  setActiveClubhouse: (club: Club | null) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  // Toast
  toast: ToastMessage | null;
  showToast: (text: string, icon?: string) => void;
}

const TurfArenaContext = createContext<TurfArenaContextValue | null>(null);

const DEFAULT_FAVORITES = ['greenfield-arena', 'arena-7-hub', 'royal-striker-pitch'];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function TurfArenaProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydratedRef = useRef(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);

  const [selectedTurfId, setSelectedTurfId] = useState<string>('greenfield-arena');
  const [prefilledSlotTime, setPrefilledSlotTime] = useState<string | undefined>(undefined);

  const [syncTurfsRaw, setSyncTurfsRaw] = useState<any[]>([]);
  const [syncBookings, setSyncBookings] = useState<SyncBookingRecord[]>([]);
  const [syncBlockedSlots, setSyncBlockedSlots] = useState<SyncBlockedSlot[]>([]);
  const [syncLeaves, setSyncLeaves] = useState<SyncLeaveRecord[]>([]);
  const fetchedOnceRef = useRef(false);

  const turfs = useMemo<Turf[]>(() => {
    if (syncTurfsRaw.length === 0) return INITIAL_TURFS;
    const mapped = syncTurfsRaw.map((st: any, idx: number) => mapSyncTurfToWebTurf(st, idx));
    const mappedIds = new Set(mapped.map((t: Turf) => t.id));
    const mappedNames = new Set(mapped.map((t: Turf) => t.name.toLowerCase()));
    const remainingStatic = INITIAL_TURFS.filter(
      (t) => !mappedIds.has(t.id) && !mappedNames.has(t.name.toLowerCase())
    );
    return [...mapped, ...remainingStatic];
  }, [syncTurfsRaw]);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(DEFAULT_FAVORITES);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [clubs, setClubs] = useState<Club[]>(INITIAL_CLUBS);
  const [clubFixtures, setClubFixtures] = useState<ClubFixture[]>(INITIAL_CLUB_FIXTURES);
  const [ownerSlots, setOwnerSlots] = useState<OwnerSlot[]>(INITIAL_OWNER_SLOTS);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState('All Zones');
  const [selectedCity, setSelectedCity] = useState('Madurai Central');
  const [defaultSport, setDefaultSport] = useState<SportCategory>('all');

  const [qrBooking, setQrBooking] = useState<Booking | null>(null);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [cancelTargetBooking, setCancelTargetBooking] = useState<Booking | null>(null);
  const [activeClubhouse, setActiveClubhouse] = useState<Club | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Hydrate client state + Firebase & local auth session after mount
  useEffect(() => {
    setFavoriteIds(safeRead<string[]>('turf_arena_v1_favorites', DEFAULT_FAVORITES));
    setBookings(safeRead<Booking[]>('turf_arena_v1_bookings', INITIAL_BOOKINGS));
    setClubs(safeRead<Club[]>('turf_arena_v1_clubs', INITIAL_CLUBS));
    setClubFixtures(safeRead<ClubFixture[]>('turf_arena_v1_fixtures', INITIAL_CLUB_FIXTURES));
    setOwnerSlots(safeRead<OwnerSlot[]>('turf_arena_v1_owner_slots', INITIAL_OWNER_SLOTS));
    hydratedRef.current = true;

    const unsubAuth = subscribeCustomerAuth((fbUser) => {
      if (fbUser) {
        setUser(fbUser);
        setAuthLoading(false);
      }
    });

    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    if (host === 'localhost' || host === '127.0.0.1') {
      fetch('/api/auth', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.user) {
            setUser((prev) => prev || d.user);
          }
        })
        .catch(() => {})
        .finally(() => setAuthLoading(false));
    } else {
      setAuthLoading(false);
    }

    return () => unsubAuth();
  }, []);

  // Live Railway API + real-time Firestore subscription + local /api/turf-sync fallback
  const fetchSyncDb = useCallback(async () => {
    const railwayDb = await fetchRailwaySyncState();
    if (railwayDb && railwayDb.turfs.length > 0) {
      setSyncTurfsRaw(railwayDb.turfs);
      setSyncBookings(railwayDb.bookings);
      setSyncBlockedSlots(railwayDb.blockedSlots);
      setSyncLeaves(railwayDb.leaves);
      return;
    }
    try {
      const res = await fetch('/api/turf-sync', { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      const db = json?.data;
      if (!db) return;

      if (Array.isArray(db.turfs) && db.turfs.length > 0) setSyncTurfsRaw((prev) => (prev.length > 0 ? prev : db.turfs));
      if (Array.isArray(db.bookings) && db.bookings.length > 0) setSyncBookings((prev) => (prev.length > 0 ? prev : db.bookings));
      if (Array.isArray(db.blockedSlots)) setSyncBlockedSlots((prev) => (prev.length > 0 ? prev : db.blockedSlots));
      if (Array.isArray(db.leaves)) setSyncLeaves((prev) => (prev.length > 0 ? prev : db.leaves));
    } catch {
      // ignore offline / static mode
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeWebFirestoreSync({
      onTurfs: (list) => setSyncTurfsRaw(list),
      onBookings: (list) => setSyncBookings(list),
      onBlockedSlots: (list) => setSyncBlockedSlots(list),
      onLeaves: (list) => setSyncLeaves(list),
    });

    if (!fetchedOnceRef.current) {
      fetchedOnceRef.current = true;
      void fetchSyncDb();
    }

    return () => unsub();
  }, [fetchSyncDb]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem('turf_arena_v1_favorites', JSON.stringify(favoriteIds));
    } catch {
      // ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem('turf_arena_v1_bookings', JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem('turf_arena_v1_clubs', JSON.stringify(clubs));
    } catch {
      // ignore
    }
  }, [clubs]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem('turf_arena_v1_fixtures', JSON.stringify(clubFixtures));
    } catch {
      // ignore
    }
  }, [clubFixtures]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem('turf_arena_v1_owner_slots', JSON.stringify(ownerSlots));
    } catch {
      // ignore
    }
  }, [ownerSlots]);

  const showToast = useCallback((text: string, icon = 'check_circle') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, icon });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const toggleFavorite = useCallback(
    (turfId: string) => {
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
    },
    [showToast]
  );

  const openArena = useCallback(
    (turfId: string) => {
      setSelectedTurfId(turfId);
      router.push(`/arenas/${turfId}`);
    },
    [router]
  );

  const openSlotBooking = useCallback(
    (turfId: string, slotTime?: string) => {
      setSelectedTurfId(turfId);
      setPrefilledSlotTime(slotTime);
      const params = new URLSearchParams({ turf: turfId });
      if (slotTime) params.set('slot', slotTime);
      router.push(`/slot-booking?${params.toString()}`);
    },
    [router]
  );

  const openAuthModal = useCallback((mode: AuthModalMode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const clientOtpRef = useRef<string | null>(null);

  const sendOtp = useCallback(
    async (phone?: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'SEND_OTP', payload: { phone } }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            if (data.user) setUser(data.user);
            setDevOtpPreview(data.devOtp || null);
            showToast('OTP sent to your mobile number!', 'sms');
            return { ok: true };
          }
        }
      } catch {}

      const fallbackOtp = String(Math.floor(100000 + Math.random() * 900000));
      clientOtpRef.current = fallbackOtp;
      setDevOtpPreview(fallbackOtp);
      showToast('OTP generated for mobile verification!', 'sms');
      return { ok: true };
    },
    [showToast]
  );

  const login = useCallback(
    async (identifier: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const fb = await firebaseCustomerLogin(identifier, password);
      if (fb.ok && fb.user) {
        setUser(fb.user);
        if (!fb.user.phoneVerified) {
          await sendOtp(fb.user.phone);
          setAuthModalMode('otp');
          showToast('Signed in! Please verify your mobile OTP to book.', 'verified_user');
        } else {
          setAuthModalOpen(false);
          showToast(`Welcome back, ${fb.user.name}!`, 'verified');
        }
        return { ok: true };
      }

      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'LOGIN', payload: { identifier, password } }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            if (!data.user.phoneVerified) {
              await sendOtp(data.user.phone);
              setAuthModalMode('otp');
              showToast('Signed in! Please verify your mobile OTP to book.', 'verified_user');
            } else {
              setAuthModalOpen(false);
              showToast(`Welcome back, ${data.user.name}!`, 'verified');
            }
            return { ok: true };
          }
        }
      } catch {}

      return { ok: false, error: fb.error || 'Invalid credentials' };
    },
    [sendOtp, showToast]
  );

  const signup = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      city: 'Madurai' | 'Bengaluru';
    }): Promise<{ ok: boolean; error?: string }> => {
      const fb = await firebaseCustomerSignup(payload);
      if (fb.ok && fb.user) {
        setUser(fb.user);
        await sendOtp(fb.user.phone);
        setAuthModalMode('otp');
        showToast('Account created on Firebase! Enter OTP to verify mobile.', 'sms');
        return { ok: true };
      }
      return { ok: false, error: fb.error || 'Sign up failed' };
    },
    [sendOtp, showToast]
  );

  const verifyOtp = useCallback(
    async (otp: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'VERIFY_OTP', payload: { otp } }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            setDevOtpPreview(null);
            setAuthModalOpen(false);
            showToast('Mobile number verified! You can now book turfs.', 'verified');
            return { ok: true };
          }
        }
      } catch {}

      if (clientOtpRef.current && otp.trim() === clientOtpRef.current) {
        const updated = await markCustomerPhoneVerifiedInFirestore(user);
        if (updated) setUser(updated);
        clientOtpRef.current = null;
        setDevOtpPreview(null);
        setAuthModalOpen(false);
        showToast('Mobile number verified! You can now book turfs.', 'verified');
        return { ok: true };
      }

      return { ok: false, error: 'Incorrect OTP code. Please check and try again.' };
    },
    [showToast, user]
  );

  const verifyFirebasePhoneToken = useCallback(
    async (idToken: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'VERIFY_FIREBASE_PHONE_TOKEN', payload: { idToken } }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            setDevOtpPreview(null);
            setAuthModalOpen(false);
            showToast('Mobile verified via Firebase SMS! You can now book turfs.', 'verified');
            return { ok: true };
          }
        }
      } catch {}

      const updated = await markCustomerPhoneVerifiedInFirestore(user);
      if (updated) setUser(updated);
      setDevOtpPreview(null);
      setAuthModalOpen(false);
      showToast('Mobile verified via Firebase SMS! You can now book turfs.', 'verified');
      return { ok: true };
    },
    [showToast, user]
  );

  const updateProfile = useCallback(
    async (payload: {
      name: string;
      phone: string;
      city: 'Madurai' | 'Bengaluru';
      defaultSport: string;
      avatarUrl?: string;
      newPassword?: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      if (!user) return { ok: false, error: 'Not signed in' };
      const fb = await firebaseCustomerUpdateProfile(user, payload);
      if (fb.ok && fb.user) {
        setUser(fb.user);
        setDefaultSport(fb.user.defaultSport as SportCategory);
        showToast(
          !fb.user.phoneVerified
            ? 'Profile saved! Please verify your new mobile number via OTP.'
            : 'Profile updated on Firebase!',
          fb.user.phoneVerified ? 'check_circle' : 'sms'
        );
        return { ok: true };
      }
      return { ok: false, error: fb.error || 'Failed to update profile' };
    },
    [showToast, user]
  );

  const logout = useCallback(async () => {
    await firebaseCustomerLogout();
    try {
      await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'LOGOUT', payload: {} }),
      });
    } catch {}
    setUser(null);
    setDevOtpPreview(null);
    setSettingsOpen(false);
    showToast('Signed out successfully', 'logout');
  }, [showToast]);

  const confirmBooking = useCallback(
    async (newBooking: Booking) => {
      if (!user) {
        openAuthModal('login');
        showToast('Please Sign In before booking a turf', 'lock');
        return;
      }
      if (!user.phoneVerified) {
        await sendOtp(user.phone);
        openAuthModal('otp');
        showToast('Verify your mobile number via OTP to complete booking', 'sms');
        return;
      }

      let syncedId = newBooking.id;
      if (newBooking.dateStr && typeof newBooking.startHour === 'number') {
        const matchedTurf = turfs.find((t) => t.id === newBooking.turfId);
        const fsRes = await createBookingInFirestore({
          id: newBooking.id,
          turfId: newBooking.turfId,
          turfName: matchedTurf?.name || newBooking.turfName,
          turfLocation: matchedTurf?.location || newBooking.location,
          dateStr: newBooking.dateStr,
          startHour: newBooking.startHour,
          durationHours:
            newBooking.durationHours || Math.max(1, Math.round(newBooking.durationMinutes / 60)),
          membersCount: newBooking.membersCount || 4,
          totalPriceRupees: newBooking.totalPaid,
          customerName: user.name,
          customerPhone: user.phone,
          customerTeam: `${newBooking.courtName} • Web`,
          notes: `${newBooking.paymentMethod}${newBooking.addons?.length ? ' • ' + newBooking.addons.join(', ') : ''}`,
          existingBookings: syncBookings,
          blockedSlots: syncBlockedSlots,
          leaves: syncLeaves,
        });
        if (!fsRes.ok) {
          showToast(fsRes.error || 'Selected slots are not available', 'error');
          return;
        }
        if (fsRes.bookingId) {
          syncedId = fsRes.bookingId;
        }
      }

      const finalBooking: Booking = { ...newBooking, id: syncedId, customerName: user.name, customerPhone: user.phone };
      setBookings((prev) => [finalBooking, ...prev]);
      router.push('/my-bookings');
      setQrBooking(finalBooking);
      showToast(`Slot #${finalBooking.id} confirmed & synced live!`, 'verified');
    },
    [user, turfs, syncBookings, syncBlockedSlots, syncLeaves, openAuthModal, sendOtp, router, showToast]
  );

  const confirmCancelBooking = useCallback(
    async (bookingId: string) => {
      await cancelBookingInFirestore(bookingId);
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
    },
    [showToast]
  );

  const createClub = useCallback((club: Club) => {
    setClubs((prev) => [club, ...prev]);
  }, []);

  const toggleRsvp = useCallback(
    (fixtureId: string) => {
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
            inCount: nextConfirmed
              ? Math.min(f.totalCount, f.inCount + 1)
              : Math.max(0, f.inCount - 1),
          };
        })
      );
    },
    [showToast]
  );

  const bookClubSlot = useCallback(
    (arenaName: string) => {
      const matched = INITIAL_TURFS.find((t) =>
        t.name.toLowerCase().includes(arenaName.toLowerCase())
      );
      openSlotBooking(matched?.id || 'greenfield-arena');
    },
    [openSlotBooking]
  );

  const upcomingCount = bookings.filter((b) => b.status === 'upcoming').length;

  return (
    <TurfArenaContext.Provider
      value={{
        user,
        authLoading,
        authModalOpen,
        setAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        devOtpPreview,
        login,
        signup,
        sendOtp,
        verifyOtp,
        verifyFirebasePhoneToken,
        updateProfile,
        logout,
        turfs,
        refreshSyncDb: fetchSyncDb,
        syncBookings,
        syncBlockedSlots,
        syncLeaves,
        selectedTurfId,
        setSelectedTurfId,
        prefilledSlotTime,
        favoriteIds,
        toggleFavorite,
        bookings,
        upcomingCount,
        clubs,
        createClub,
        clubFixtures,
        toggleRsvp,
        ownerSlots,
        setOwnerSlots,
        searchQuery,
        setSearchQuery,
        selectedZone,
        setSelectedZone,
        selectedCity,
        setSelectedCity,
        defaultSport,
        setDefaultSport,
        openArena,
        openSlotBooking,
        confirmBooking,
        bookClubSlot,
        qrBooking,
        setQrBooking,
        policyOpen,
        setPolicyOpen,
        cancelTargetBooking,
        setCancelTargetBooking,
        confirmCancelBooking,
        activeClubhouse,
        setActiveClubhouse,
        settingsOpen,
        setSettingsOpen,
        toast,
        showToast,
      }}
    >
      {children}
    </TurfArenaContext.Provider>
  );
}

export function useTurfArena() {
  const ctx = useContext(TurfArenaContext);
  if (!ctx) {
    throw new Error('useTurfArena must be used inside TurfArenaProvider');
  }
  return ctx;
}
