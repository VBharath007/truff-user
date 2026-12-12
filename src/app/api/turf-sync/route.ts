import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PricingRule {
  id: string;
  durationHours: number;
  membersCount: number;
  priceRupees: number;
}

interface SyncTurf {
  id: string;
  slug: string;
  name: string;
  sport: string;
  subtitle?: string;
  badge?: string;
  surfaceTag?: string;
  discountOffer?: string;
  location: {
    address: string;
    area: string;
    city: string;
    state: string;
    lat: number;
    lng: number;
    googleMapsUrl: string;
    distanceKm?: number;
    driveMins?: number;
    parkingNote?: string;
  };
  description: string;
  images: string[];
  gallery?: { src: string; alt: string; thumbLabel: string }[];
  operatingHours: {
    openHour: number;
    closeHour: number;
  };
  defaultHourlyRate: number;
  peakPricePerHour?: number;
  facilities: string[];
  tags?: string[];
  specs?: {
    dimensions: string;
    dimensionsSub: string;
    pileHeight: string;
    pileHeightSub: string;
    lightingLux: string;
    lightingSub: string;
    infillCushion: string;
    infillSub: string;
  };
  manager?: {
    name: string;
    role?: string;
    responseTime: string;
    phone?: string;
  };
  pricingRules: PricingRule[];
}

interface LeaveRecord {
  turfId: string;
  dateStr: string;
  reason?: string;
}

interface BlockedSlotRecord {
  turfId: string;
  dateStr: string;
  hour: number;
  reason?: string;
}

interface TurfBooking {
  id: string;
  turfId: string;
  turfName: string;
  turfLocation: string;
  dateStr: string;
  startTime: string;
  endTime: string;
  startHour: number;
  endHour: number;
  durationHours: number;
  membersCount: number;
  totalPriceRupees: number;
  status: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled';
  customerName: string;
  customerPhone: string;
  customerTeam?: string;
  notes?: string;
  createdAt: string;
}

interface TurfDatabaseState {
  turfs: SyncTurf[];
  leaves: LeaveRecord[];
  blockedSlots: BlockedSlotRecord[];
  bookings: TurfBooking[];
  teams?: any[];
}

function formatHour(hour: number): string {
  if (hour === 24 || hour === 0) return '12:00 AM';
  const period = hour >= 12 && hour < 24 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const padH = displayHour < 10 ? `0${displayHour}` : `${displayHour}`;
  return `${padH}:00 ${period}`;
}

function isHourInOperatingHours(turf: SyncTurf, h: number): boolean {
  const open = turf.operatingHours?.openHour ?? 6;
  const close = turf.operatingHours?.closeHour ?? 23;
  if (open === 0 && (close === 24 || close === 0)) return true;
  if (close > open) return h >= open && h < close;
  return h >= open || h < close;
}

function checkConsecutiveAvailability(
  turf: SyncTurf,
  dateStr: string,
  startHour: number,
  durationHours: number,
  existingBookings: TurfBooking[],
  blockedSlots: BlockedSlotRecord[],
  isLeaveDate: boolean
): { isAvailable: boolean; conflictReason?: string } {
  if (isLeaveDate) {
    return { isAvailable: false, conflictReason: 'Turf is closed for maintenance/leave on this date' };
  }
  const endHour = startHour + durationHours;
  for (let h = startHour; h < endHour; h++) {
    if (!isHourInOperatingHours(turf, h)) {
      return { isAvailable: false, conflictReason: `Hour ${formatHour(h)} is outside operating hours` };
    }
    const isBlocked = blockedSlots.some(b => b.turfId === turf.id && b.dateStr === dateStr && b.hour === h);
    if (isBlocked) {
      return { isAvailable: false, conflictReason: `Slot ${formatHour(h)} is blocked by owner` };
    }
    const overlap = existingBookings.find(
      b =>
        b.turfId === turf.id &&
        b.dateStr === dateStr &&
        b.status !== 'Cancelled' &&
        b.status !== 'Rejected' &&
        h >= b.startHour &&
        h < b.endHour
    );
    if (overlap) {
      return { isAvailable: false, conflictReason: `Slot ${formatHour(h)} is already booked` };
    }
  }
  return { isAvailable: true };
}

function isShuttleCourtTurf(turf: Pick<SyncTurf, 'sport' | 'name'>): boolean {
  const s = `${turf.sport || ''} ${turf.name || ''}`.toLowerCase();
  return s.includes('badminton') || s.includes('shuttle');
}

function resolveShuttleMemberPrice(
  rules: PricingRule[],
  membersCount: number,
  multiplier: number
): number | null {
  if (rules.length === 0) return null;
  const sortedAsc = [...rules].sort((a, b) => a.membersCount - b.membersCount);
  const ceiling = sortedAsc.find(r => r.membersCount >= membersCount);
  if (ceiling) return Math.round(ceiling.priceRupees * multiplier);
  const maxRule = sortedAsc[sortedAsc.length - 1];
  const extraMembers = Math.max(0, membersCount - maxRule.membersCount);
  const perHr = maxRule.priceRupees + extraMembers * (maxRule.priceRupees / maxRule.membersCount) * 0.5;
  return Math.round(perHr * multiplier);
}

function calculateDynamicPrice(turf: SyncTurf, durationHours: number, membersCount: number): number {
  if (!isShuttleCourtTurf(turf)) {
    return Math.round(turf.defaultHourlyRate * durationHours);
  }

  const rules = turf.pricingRules || [];
  const exact = rules.find(r => r.durationHours === durationHours && r.membersCount === membersCount);
  if (exact) return exact.priceRupees;

  const durationRules = rules.filter(r => r.durationHours === durationHours);
  const durPrice = resolveShuttleMemberPrice(durationRules, membersCount, 1);
  if (durPrice !== null) return durPrice;

  if (durationHours !== 1) {
    const oneHrRules = rules.filter(r => r.durationHours === 1);
    const oneHrPrice = resolveShuttleMemberPrice(oneHrRules, membersCount, durationHours);
    if (oneHrPrice !== null) return oneHrPrice;
  }

  return Math.round(turf.defaultHourlyRate * durationHours);
}

async function getDbFilePath(): Promise<string> {
  const candidates = [
    path.resolve(process.cwd(), '..', '..', 'data', 'turf-db.json'),
    path.resolve(process.cwd(), 'data', 'turf-db.json'),
    path.resolve(process.cwd(), '..', 'data', 'turf-db.json'),
  ];
  for (const c of candidates) {
    try {
      await fs.access(c);
      return c;
    } catch {}
  }
  return candidates[0];
}

async function readDb(): Promise<TurfDatabaseState> {
  const targetPath = await getDbFilePath();
  try {
    const content = await fs.readFile(/*turbopackIgnore: true*/ targetPath, 'utf-8');
    return JSON.parse(content) as TurfDatabaseState;
  } catch {
    return { turfs: [], leaves: [], blockedSlots: [], bookings: [] };
  }
}

async function writeDb(state: TurfDatabaseState): Promise<void> {
  const targetPath = await getDbFilePath();
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(targetPath), { recursive: true });
  await fs.writeFile(/*turbopackIgnore: true*/ targetPath, JSON.stringify(state, null, 2), 'utf-8');
}

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({ success: true, data: db, ...db });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, payload } = body;
    const db = await readDb();

    switch (action) {
      case 'CREATE_TURF': {
        const { turf } = payload as { turf: SyncTurf };
        if (!turf || !turf.name) {
          return NextResponse.json({ success: false, error: 'Invalid turf payload' }, { status: 400 });
        }
        const exists = db.turfs.some(t => t.id === turf.id);
        if (exists) {
          db.turfs = db.turfs.map(t => (t.id === turf.id ? { ...t, ...turf } : t));
        } else {
          db.turfs.unshift(turf);
        }
        await writeDb(db);
        return NextResponse.json({ success: true, turf });
      }

      case 'CREATE_BOOKING': {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
          return NextResponse.json(
            { success: false, error: 'Please Sign In to book a turf', code: 'AUTH_REQUIRED' },
            { status: 401 }
          );
        }
        if (!sessionUser.phoneVerified) {
          return NextResponse.json(
            {
              success: false,
              error: 'Please verify your mobile number via OTP before booking',
              code: 'OTP_REQUIRED',
            },
            { status: 403 }
          );
        }

        const {
          turfId,
          dateStr,
          startHour,
          durationHours,
          membersCount,
          customerName,
          customerPhone,
          customerTeam,
          notes,
          totalPriceRupees: customTotalPrice,
        } = payload;

        const turf = db.turfs.find(t => t.id === turfId);
        if (!turf) {
          return NextResponse.json({ success: false, error: 'Turf not found' }, { status: 404 });
        }

        const isLeave = db.leaves.some(l => l.turfId === turfId && l.dateStr === dateStr);
        const check = checkConsecutiveAvailability(
          turf,
          dateStr,
          Number(startHour),
          Number(durationHours),
          db.bookings,
          db.blockedSlots,
          isLeave
        );

        if (!check.isAvailable) {
          return NextResponse.json(
            { success: false, error: check.conflictReason || 'Selected slots are not available' },
            { status: 400 }
          );
        }

        const computedPrice = calculateDynamicPrice(turf, Number(durationHours), Number(membersCount || 10));
        const endHour = Number(startHour) + Number(durationHours);

        const newBooking: TurfBooking = {
          id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
          turfId,
          turfName: turf.name,
          turfLocation: `${turf.location.area}, ${turf.location.city}`,
          dateStr,
          startTime: formatHour(Number(startHour)),
          endTime: formatHour(endHour),
          startHour: Number(startHour),
          endHour,
          durationHours: Number(durationHours),
          membersCount: Number(membersCount || 10),
          totalPriceRupees:
            typeof customTotalPrice === 'number' && customTotalPrice > 0 ? customTotalPrice : computedPrice,
          status: 'Confirmed',
          customerName: sessionUser.name || customerName || 'Web Player',
          customerPhone: sessionUser.phone || customerPhone || '+91 98765 43210',
          customerTeam: customerTeam || 'Web Booking',
          notes: notes || '',
          createdAt: new Date().toISOString(),
        };

        db.bookings.push(newBooking);
        await writeDb(db);
        return NextResponse.json({ success: true, booking: newBooking });
      }

      case 'UPDATE_BOOKING_STATUS': {
        const { bookingId, status } = payload;
        const booking = db.bookings.find(b => b.id === bookingId);
        if (!booking) {
          return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
        }
        booking.status = status;
        await writeDb(db);
        return NextResponse.json({ success: true, booking });
      }

      default:
        return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
