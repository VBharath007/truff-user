'use client';

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import { firebaseApp, firebaseAuth } from './firebase-client';
import type {
  AuthUser,
  SyncBlockedSlot,
  SyncBookingRecord,
  SyncLeaveRecord,
} from '@/context/TurfArenaContext';

export const RAILWAY_TURF_SYNC_URL =
  process.env.NEXT_PUBLIC_TURF_SYNC_URL ||
  'https://truff-backend-production.up.railway.app/api/v1/turf-sync';

export const firestoreDb: Firestore = getFirestore(firebaseApp);

export async function fetchRailwaySyncState(): Promise<{
  turfs: any[];
  bookings: SyncBookingRecord[];
  blockedSlots: SyncBlockedSlot[];
  leaves: SyncLeaveRecord[];
} | null> {
  try {
    const res = await fetch(RAILWAY_TURF_SYNC_URL, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    const raw = json?.data || json;
    if (raw && Array.isArray(raw.turfs)) {
      return {
        turfs: raw.turfs,
        bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
        blockedSlots: Array.isArray(raw.blockedSlots) ? raw.blockedSlots : [],
        leaves: Array.isArray(raw.leaves) ? raw.leaves : [],
      };
    }
  } catch {}
  return null;
}

function parseSyncTurfDoc(raw: Record<string, any>, docId: string): Record<string, any> {
  if (typeof raw.payloadJson === 'string' && raw.payloadJson.trim().startsWith('{')) {
    try {
      return { id: docId, ...JSON.parse(raw.payloadJson), ...raw };
    } catch {
      return { id: docId, ...raw };
    }
  }
  return { id: docId, ...raw };
}

export function subscribeWebFirestoreSync(handlers: {
  onTurfs: (turfs: any[]) => void;
  onBookings: (bookings: SyncBookingRecord[]) => void;
  onBlockedSlots: (slots: SyncBlockedSlot[]) => void;
  onLeaves: (leaves: SyncLeaveRecord[]) => void;
}): () => void {
  const unsubTurfs = onSnapshot(
    collection(firestoreDb, 'turfs'),
    (snap) => {
      const list = snap.docs.map((d) => parseSyncTurfDoc(d.data(), d.id));
      if (list.length > 0) handlers.onTurfs(list);
    },
    () => {}
  );

  const unsubBookings = onSnapshot(
    collection(firestoreDb, 'bookings'),
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          turfId: String(data.turfId || ''),
          dateStr: String(data.dateStr || ''),
          startHour: Number(data.startHour ?? 0),
          endHour: Number(data.endHour ?? 0),
          status: String(data.status || 'Confirmed'),
          customerName: String(data.customerName || 'Player'),
        } satisfies SyncBookingRecord;
      });
      handlers.onBookings(list);
    },
    () => {}
  );

  const unsubBlocked = onSnapshot(
    collection(firestoreDb, 'blockedSlots'),
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          turfId: String(data.turfId || ''),
          dateStr: String(data.dateStr || ''),
          hour: Number(data.hour ?? 0),
          reason: data.reason ? String(data.reason) : undefined,
        } satisfies SyncBlockedSlot;
      });
      handlers.onBlockedSlots(list);
    },
    () => {}
  );

  const unsubLeaves = onSnapshot(
    collection(firestoreDb, 'leaves'),
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          turfId: String(data.turfId || ''),
          dateStr: String(data.dateStr || ''),
          reason: data.reason ? String(data.reason) : undefined,
        } satisfies SyncLeaveRecord;
      });
      handlers.onLeaves(list);
    },
    () => {}
  );

  return () => {
    unsubTurfs();
    unsubBookings();
    unsubBlocked();
    unsubLeaves();
  };
}

function formatHour12(hour: number): string {
  if (hour === 24 || hour === 0) return '12:00 AM';
  const period = hour >= 12 && hour < 24 ? 'PM' : 'AM';
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h < 10 ? `0${h}` : h}:00 ${period}`;
}

function mirrorLocalWebApi(url: string, body: unknown) {
  if (typeof window === 'undefined') return;
  const host = window.location.hostname;
  if (host !== 'localhost' && host !== '127.0.0.1') return;
  void fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => {});
}

export async function createBookingInFirestore(params: {
  id: string;
  turfId: string;
  turfName: string;
  turfLocation: string;
  dateStr: string;
  startHour: number;
  durationHours: number;
  membersCount: number;
  totalPriceRupees: number;
  customerName: string;
  customerPhone: string;
  customerTeam: string;
  notes: string;
  existingBookings: SyncBookingRecord[];
  blockedSlots: SyncBlockedSlot[];
  leaves: SyncLeaveRecord[];
}): Promise<{ ok: boolean; bookingId?: string; error?: string }> {
  const {
    id,
    turfId,
    turfName,
    turfLocation,
    dateStr,
    startHour,
    durationHours,
    membersCount,
    totalPriceRupees,
    customerName,
    customerPhone,
    customerTeam,
    notes,
    existingBookings,
    blockedSlots,
    leaves,
  } = params;

  const isLeave = leaves.some((l) => l.turfId === turfId && l.dateStr === dateStr);
  if (isLeave) {
    return { ok: false, error: 'Turf is closed for leave/holiday on this date.' };
  }

  const endHour = startHour + durationHours;
  for (let h = startHour; h < endHour; h++) {
    const blocked = blockedSlots.find(
      (b) => b.turfId === turfId && b.dateStr === dateStr && b.hour === h
    );
    if (blocked) {
      return { ok: false, error: `Slot ${formatHour12(h)} is blocked by owner.` };
    }
    const overlap = existingBookings.find(
      (b) =>
        b.turfId === turfId &&
        b.dateStr === dateStr &&
        b.status !== 'Cancelled' &&
        b.status !== 'Rejected' &&
        h >= b.startHour &&
        h < b.endHour
    );
    if (overlap) {
      return { ok: false, error: `Slot ${formatHour12(h)} is already booked.` };
    }
  }

  const bookingPayload = {
    turfId,
    dateStr,
    startHour,
    durationHours,
    membersCount,
    customerName,
    customerPhone,
    customerTeam,
    notes,
    totalPriceRupees,
  };

  try {
    const apiRes = await fetch(RAILWAY_TURF_SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'CREATE_BOOKING', payload: bookingPayload }),
    });
    if (apiRes.ok) {
      const apiJson = await apiRes.json();
      if (apiJson?.success && apiJson?.booking?.id) {
        mirrorLocalWebApi('/api/turf-sync', {
          action: 'CREATE_BOOKING',
          payload: bookingPayload,
        });
        return { ok: true, bookingId: String(apiJson.booking.id) };
      }
      if (apiJson?.error) {
        return { ok: false, error: String(apiJson.error) };
      }
    }
  } catch {}

  const bookingId = id.startsWith('BK-') ? id : `BK-${Math.floor(1000 + Math.random() * 9000)}`;
  const docPayload = {
    id: bookingId,
    turfId,
    turfName,
    turfLocation,
    dateStr,
    startTime: formatHour12(startHour),
    endTime: formatHour12(endHour),
    startHour,
    endHour,
    durationHours,
    membersCount,
    totalPriceRupees,
    status: 'Confirmed',
    customerName,
    customerPhone,
    customerTeam,
    notes,
    createdAt: new Date().toISOString(),
  };

  await setDoc(doc(firestoreDb, 'bookings', bookingId), docPayload, { merge: true });
  mirrorLocalWebApi('/api/turf-sync', {
    action: 'CREATE_BOOKING',
    payload: bookingPayload,
  });
  return { ok: true, bookingId };
}

export async function cancelBookingInFirestore(bookingId: string): Promise<void> {
  try {
    const apiRes = await fetch(RAILWAY_TURF_SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'UPDATE_BOOKING_STATUS',
        payload: { bookingId, status: 'Cancelled' },
      }),
    });
    if (apiRes.ok) {
      mirrorLocalWebApi('/api/turf-sync', {
        action: 'UPDATE_BOOKING_STATUS',
        payload: { bookingId, status: 'Cancelled' },
      });
      return;
    }
  } catch {}
  try {
    await setDoc(
      doc(firestoreDb, 'bookings', bookingId),
      { status: 'Cancelled', updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch {}
  mirrorLocalWebApi('/api/turf-sync', {
    action: 'UPDATE_BOOKING_STATUS',
    payload: { bookingId, status: 'Cancelled' },
  });
}

async function readUserProfileDoc(
  uid: string,
  fallback: Partial<AuthUser>
): Promise<AuthUser> {
  try {
    const snap = await getDoc(doc(firestoreDb, 'users', uid));
    if (snap.exists()) {
      const d = snap.data() as Partial<AuthUser>;
      return {
        id: uid,
        name: d.name || fallback.name || 'Player',
        email: d.email || fallback.email || '',
        phone: d.phone || fallback.phone || '',
        phoneVerified: Boolean(d.phoneVerified),
        city: d.city === 'Bengaluru' ? 'Bengaluru' : 'Madurai',
        defaultSport: d.defaultSport || 'all',
        avatarUrl: d.avatarUrl,
        createdAt: d.createdAt || new Date().toISOString(),
      };
    }
  } catch {}
  return {
    id: uid,
    name: fallback.name || 'Player',
    email: fallback.email || '',
    phone: fallback.phone || '',
    phoneVerified: Boolean(fallback.phoneVerified),
    city: fallback.city === 'Bengaluru' ? 'Bengaluru' : 'Madurai',
    defaultSport: fallback.defaultSport || 'all',
    avatarUrl: fallback.avatarUrl,
    createdAt: fallback.createdAt || new Date().toISOString(),
  };
}

export function subscribeCustomerAuth(
  onUser: (user: AuthUser | null) => void
): () => void {
  return onAuthStateChanged(firebaseAuth, async (fbUser) => {
    if (!fbUser) return;
    const profile = await readUserProfileDoc(fbUser.uid, {
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Player',
      email: fbUser.email || '',
      phone: fbUser.phoneNumber || '',
      phoneVerified: Boolean(fbUser.phoneNumber),
    });
    onUser(profile);
  });
}

export async function firebaseCustomerLogin(
  identifier: string,
  password: string
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  const email = identifier.trim();
  if (!email.includes('@')) {
    return { ok: false, error: 'Please sign in with your registered email address.' };
  }
  try {
    const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const u = cred.user;
    const profile = await readUserProfileDoc(u.uid, {
      name: u.displayName || email.split('@')[0],
      email: u.email || email,
      phone: u.phoneNumber || '',
      phoneVerified: Boolean(u.phoneNumber),
    });
    return { ok: true, user: profile };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Sign in failed' };
  }
}

export async function firebaseCustomerSignup(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  city: 'Madurai' | 'Bengaluru';
}): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  try {
    const cred = await createUserWithEmailAndPassword(
      firebaseAuth,
      payload.email.trim(),
      payload.password
    );
    await updateProfile(cred.user, { displayName: payload.name.trim() });
    const profile: AuthUser = {
      id: cred.user.uid,
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      phoneVerified: false,
      city: payload.city,
      defaultSport: 'all',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(firestoreDb, 'users', cred.user.uid), profile, { merge: true });
    return { ok: true, user: profile };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Sign up failed' };
  }
}

export async function markCustomerPhoneVerifiedInFirestore(
  currentUser: AuthUser | null
): Promise<AuthUser | null> {
  const uid = firebaseAuth.currentUser?.uid || currentUser?.id;
  if (!uid || !currentUser) return currentUser;
  const updated: AuthUser = { ...currentUser, phoneVerified: true };
  try {
    await setDoc(
      doc(firestoreDb, 'users', uid),
      { ...updated, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch {}
  return updated;
}

export async function firebaseCustomerUpdateProfile(
  currentUser: AuthUser,
  payload: {
    name: string;
    phone: string;
    city: 'Madurai' | 'Bengaluru';
    defaultSport: string;
    avatarUrl?: string;
    newPassword?: string;
  }
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  try {
    const fbUser = firebaseAuth.currentUser;
    if (fbUser) {
      await updateProfile(fbUser, { displayName: payload.name.trim() });
      if (payload.newPassword && payload.newPassword.length >= 6) {
        await updatePassword(fbUser, payload.newPassword);
      }
    }
    const uid = fbUser?.uid || currentUser.id;
    const phoneChanged = payload.phone.trim() !== currentUser.phone;
    const updated: AuthUser = {
      ...currentUser,
      id: uid,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      phoneVerified: phoneChanged ? false : currentUser.phoneVerified,
      city: payload.city,
      defaultSport: payload.defaultSport,
      avatarUrl: payload.avatarUrl ?? currentUser.avatarUrl,
    };
    await setDoc(
      doc(firestoreDb, 'users', uid),
      { ...updated, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    return { ok: true, user: updated };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to update profile' };
  }
}

export async function firebaseCustomerLogout(): Promise<void> {
  try {
    await signOut(firebaseAuth);
  } catch {}
}
