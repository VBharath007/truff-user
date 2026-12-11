export type ViewId =
  | 'explore-turfs'
  | 'arena-details'
  | 'slot-booking'
  | 'my-bookings'
  | 'owner-schedule'
  | 'favorites-clubs';

export type SportCategory =
  | 'all'
  | 'football'
  | 'cricket'
  | 'badminton'
  | 'pickleball'
  | 'multisport';

export interface TurfAmenity {
  icon: string;
  label: string;
  sublabel?: string;
  highlight?: boolean;
}

export interface TurfGalleryItem {
  src: string;
  alt: string;
  thumbLabel: string;
}

export interface TurfCourt {
  id: string;
  name: string;
  shortName: string;
  sportType: string;
  pricePerHour: number;
  peakPricePerHour: number;
}

export interface Turf {
  id: string;
  name: string;
  subtitle: string;
  location: string;
  city: 'Madurai' | 'Bengaluru';
  zone: string;
  distanceKm: number;
  driveMins: number;
  rating: number;
  reviewCount: number;
  pricePerHour: number;
  peakPricePerHour: number;
  badge: string;
  urgencyTag?: string;
  surfaceTag?: string;
  discountOffer?: string;
  parkingNote?: string;
  description?: string;
  googleMapsUrl?: string;
  sports: SportCategory[];
  tags: string[];
  amenities: TurfAmenity[];
  openLabel: string;
  openHour?: number;
  closeHour?: number;
  image: string;
  gallery: TurfGalleryItem[];
  mapPosition: { top: string; left: string };
  courts: TurfCourt[];
  specs: {
    dimensions: string;
    dimensionsSub: string;
    pileHeight: string;
    pileHeightSub: string;
    lightingLux: string;
    lightingSub: string;
    infillCushion: string;
    infillSub: string;
  };
  manager: {
    initials: string;
    name: string;
    responseTime: string;
  };
  pricingRules?: {
    id: string;
    durationHours: number;
    membersCount: number;
    priceRupees: number;
  }[];
}

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  turfId: string;
  turfName: string;
  courtName: string;
  pitchType: string;
  sportLabel: string;
  badgeText: string;
  location: string;
  dateLabel: string;
  timeSlot: string;
  durationMinutes: number;
  totalPaid: number;
  paymentMethod: string;
  status: BookingStatus;
  image: string;
  addons: string[];
  refundNote?: string;
  dateStr?: string;
  startHour?: number;
  durationHours?: number;
  membersCount?: number;
  customerName?: string;
  customerPhone?: string;
}

export interface Club {
  id: string;
  initials: string;
  name: string;
  roleDivision: string;
  statusLabel: string;
  statusTone: 'emerald' | 'gold';
  nextFixtureLabel: string;
  nextFixtureText: string;
  memberCount: number;
  avatars: string[];
  crestBg: string;
  crestText: string;
  sport: string;
  homeArena: string;
}

export interface ClubFixture {
  id: string;
  dateLabel: string;
  timeLabel: string;
  clubName: string;
  arenaPitch: string;
  format: string;
  inCount: number;
  totalCount: number;
  rsvpConfirmed: boolean;
}

export type OwnerSlotStatus = 'available' | 'online' | 'walkin' | 'maintenance' | 'corporate';

export interface OwnerSlot {
  id: string;
  courtId: string;
  hourLabel: string;
  rangeLabel: string;
  status: OwnerSlotStatus;
  price: number;
  playerName?: string;
  bookingRef?: string;
  matchType?: string;
  phone?: string;
  paymentInfo?: string;
  extraNotes?: string;
  maintenanceTitle?: string;
  maintenanceCrew?: string;
  vipBadge?: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  icon: string;
}
