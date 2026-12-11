'use client';

import React, { useMemo, useState } from 'react';
import {
  EXPLORE_RADAR_MAP_URL,
  HERO_BACKDROP_URL,
  SPORT_CATEGORIES,
} from '../data/mockData';
import { SportCategory, Turf } from '../types/turf';
import { TurfImage } from '../components/TurfImage';

interface ExploreTurfsViewProps {
  turfs: Turf[];
  favoriteIds: string[];
  onToggleFavorite: (turfId: string) => void;
  onSelectTurf: (turfId: string) => void;
  onBookTurf: (turfId: string) => void;
  searchQuery: string;
  selectedZone: string;
  selectedCity: string;
  defaultSport: SportCategory;
  onOpenSettings: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const ExploreTurfsView: React.FC<ExploreTurfsViewProps> = ({
  turfs,
  favoriteIds,
  onToggleFavorite,
  onSelectTurf,
  onBookTurf,
  searchQuery,
  selectedZone,
  selectedCity,
  defaultSport,
  onOpenSettings,
  onShowToast,
}) => {
  const [selectedSport, setSelectedSport] = useState<SportCategory>(defaultSport);
  const [dateFilter, setDateFilter] = useState<'Today' | 'Tomorrow' | 'Weekend'>('Today');
  const [timeWindow, setTimeWindow] = useState<string>('Prime Floodlights (6 PM - 12 AM)');
  const [timeWindowOpen, setTimeWindowOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<'all' | 'budget' | 'mid' | 'premium'>('all');
  const [priceOpen, setPriceOpen] = useState(false);
  const [floodlightsOnly, setFloodlightsOnly] = useState(false);
  const [parkingOnly, setParkingOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });
  const [isDraggingMap, setIsDraggingMap] = useState(false);
  const dragOriginRef = React.useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [inviteBroadcasted, setInviteBroadcasted] = useState(false);
  const [animatingHeart, setAnimatingHeart] = useState<string | null>(null);

  const filteredTurfs = useMemo(() => {
    return turfs.filter((t) => {
      if (selectedSport !== 'all' && !t.sports.includes(selectedSport)) return false;

      if (selectedCity === 'Madurai Central' && t.city !== 'Madurai') return false;
      if (selectedCity === 'Bengaluru Central' && t.city !== 'Bengaluru' && t.city !== 'Madurai') {
        // Keep flagship Madurai arenas visible unless user filters by specific zone
      }

      if (selectedZone !== 'All Zones' && t.zone !== selectedZone && t.city !== selectedZone) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${t.name} ${t.location} ${t.tags.join(' ')} ${t.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (priceRange === 'budget' && t.pricePerHour > 1100) return false;
      if (priceRange === 'mid' && (t.pricePerHour < 1000 || t.pricePerHour > 1400)) return false;
      if (priceRange === 'premium' && t.pricePerHour < 1400) return false;

      if (
        floodlightsOnly &&
        !t.amenities.some((a) => a.label.toLowerCase().includes('flood') || a.label.toLowerCase().includes('led'))
      ) {
        return false;
      }
      if (
        parkingOnly &&
        !t.amenities.some((a) => a.label.toLowerCase().includes('parking'))
      ) {
        return false;
      }

      return true;
    });
  }, [
    turfs,
    selectedSport,
    selectedCity,
    selectedZone,
    searchQuery,
    priceRange,
    floodlightsOnly,
    parkingOnly,
  ]);

  const sportCounts = useMemo(() => {
    const cityTurfs = turfs.filter((t) =>
      selectedCity === 'Madurai Central' ? t.city === 'Madurai' : true
    );
    const counts: Record<string, number> = {};
    SPORT_CATEGORIES.forEach((cat) => {
      counts[cat.id] = cityTurfs.filter((t) => t.sports.includes(cat.id)).length;
    });
    return { counts, total: cityTurfs.length };
  }, [turfs, selectedCity]);

  const priceRangeLabel =
    priceRange === 'all'
      ? '₹800 - ₹1,800/hr'
      : priceRange === 'budget'
      ? 'Under ₹1,100/hr'
      : priceRange === 'mid'
      ? '₹1,000 - ₹1,400/hr'
      : '₹1,400+/hr';

  return (
    <div className="flex flex-col w-full gap-6 lg:gap-8 fade-in-up">
      {/* Dynamic Spotlight Hero Banner */}
      <section className="relative w-full rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-r from-[#022c22] via-[#064E3B] to-[#065F46] text-white border border-amber-500/20 group">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div
            className="w-full h-full bg-cover bg-center mix-blend-luminosity opacity-25 transform scale-105 transition-transform duration-1000 ease-out group-hover:scale-110"
            style={{ backgroundImage: `url('${HERO_BACKDROP_URL}')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#022c22]/90 via-[#064e3b]/75 to-amber-950/40 backdrop-blur-[2px]" />
          <div className="absolute -top-20 right-1/4 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl animate-hero-glow" />
          <div
            className="absolute -bottom-20 left-10 w-96 h-96 bg-emerald-400/25 rounded-full blur-3xl animate-hero-glow"
            style={{ animationDelay: '-4s' }}
          />
        </div>

        <div className="relative z-10 p-6 md:p-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6">
          <div className="flex flex-col max-w-2xl gap-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40 shadow-sm w-fit backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
              </span>
              <span className="text-[11px] uppercase tracking-widest font-extrabold text-amber-300">
                Grand Arena Pass • Instant Pitch Confirmation
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h1 className="text-[34px] md:text-[48px] leading-[42px] md:leading-[56px] tracking-[-0.03em] text-white font-extrabold drop-shadow-md">
                Ready to play?
              </h1>
              <p className="text-[15px] md:text-[16px] text-amber-100/90 leading-relaxed max-w-xl">
                Discover and book the finest floodlit arenas across Madurai &amp; Bengaluru in 60
                seconds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#turfs-directory"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('turfs-directory')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 text-[#022c22] text-[14px] font-extrabold shadow-lg shadow-amber-500/25 hover:from-amber-300 hover:to-amber-400 hover:scale-[1.03] active:scale-95 transition-all duration-200 border border-amber-300/60 group/btn whitespace-nowrap"
              >
                <span>Explore Nearby Arenas</span>
                <span className="material-symbols-outlined text-[20px] transition-transform duration-200 group-hover/btn:translate-x-1">
                  arrow_forward
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  onShowToast('GPS locked: Koodal Nagar & Koramangala within 4.5 km', 'my_location');
                  setViewMode('map');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 backdrop-blur-xl text-white text-[14px] font-semibold border border-white/20 hover:bg-white/20 hover:border-amber-300/40 active:scale-95 transition-all duration-200 shadow-sm whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-amber-300 text-[20px]">
                  near_me
                </span>
                <span>Detect Current Location</span>
              </button>
            </div>
          </div>

          {/* Performance Metric Strip */}
          <div className="grid grid-cols-3 gap-3 md:gap-4 w-full xl:w-auto">
            <div className="flex flex-col items-center justify-center p-4 md:p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-inner text-center hover:-translate-y-1 hover:border-amber-400/50 transition-all duration-200">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-2">
                <span className="material-symbols-outlined text-[20px]">stadium</span>
              </div>
              <span className="text-[22px] md:text-[24px] text-white font-extrabold tabular-nums tracking-tight">
                48+
              </span>
              <span className="text-[11px] text-amber-200/80 font-bold uppercase tracking-wider">
                Turf Arenas
              </span>
            </div>

            <div className="flex flex-col items-center justify-center p-4 md:p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-inner text-center hover:-translate-y-1 hover:border-emerald-400/50 transition-all duration-200">
              <div className="w-9 h-9 rounded-xl bg-emerald-400/20 border border-emerald-400/30 flex items-center justify-center text-emerald-200 mb-2">
                <span className="material-symbols-outlined text-[20px]">sports_soccer</span>
              </div>
              <span className="text-[22px] md:text-[24px] text-white font-extrabold tabular-nums tracking-tight">
                14.2k
              </span>
              <span className="text-[11px] text-amber-200/80 font-bold uppercase tracking-wider">
                Matches Hosted
              </span>
            </div>

            <div className="flex flex-col items-center justify-center p-4 md:p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-inner text-center hover:-translate-y-1 hover:border-amber-400/50 transition-all duration-200">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-2">
                <span
                  className="material-symbols-outlined text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              </div>
              <span className="text-[22px] md:text-[24px] text-amber-200 font-extrabold tabular-nums tracking-tight">
                4.92
              </span>
              <span className="text-[11px] text-amber-200/80 font-bold uppercase tracking-wider">
                Player Rating
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Sport Category Filter Rail */}
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-[#6d7770] font-bold">
              Pick Your Discipline
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-[10.5px] font-bold text-[#064E3B] tabular-nums">
              {selectedSport === 'all'
                ? `${filteredTurfs.length} arenas live`
                : `${filteredTurfs.length} ${SPORT_CATEGORIES.find((c) => c.id === selectedSport)?.name || ''} match${filteredTurfs.length === 1 ? '' : 'es'}`}
            </span>
            {selectedSport !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedSport('all')}
                className="text-[11px] font-bold text-[#064E3B] underline hover:text-[#D97706] cursor-pointer"
              >
                Show All Sports
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="text-[11px] text-[#064E3B] font-semibold cursor-pointer hover:underline transition-colors"
          >
            Customize default sport
          </button>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto py-2 px-1 -mx-1 scrollbar-none">
          {SPORT_CATEGORIES.map((cat) => {
            const isActive = selectedSport === cat.id;
            const liveCount = sportCounts.counts[cat.id] ?? 0;
            const unitLabel =
              cat.id === 'badminton' || cat.id === 'pickleball'
                ? liveCount === 1
                  ? 'court live'
                  : 'courts live'
                : liveCount === 1
                ? 'arena live'
                : 'arenas live';
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedSport((prev) => (prev === cat.id ? 'all' : cat.id));
                }}
                aria-pressed={isActive}
                className={`group flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-2xl backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-white via-emerald-50/80 to-white shadow-[0_10px_24px_-6px_rgba(6,78,59,0.22)] ring-2 ring-[#064E3B] border border-[#064E3B]/25'
                    : 'bg-white/80 shadow-sm hover:bg-white hover:shadow-md border border-amber-900/10'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-9 h-9 rounded-xl transition-transform duration-200 group-hover:scale-110 shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-br from-[#064E3B] to-[#065F46] text-white shadow-sm'
                      : 'bg-amber-50 text-[#064E3B] border border-amber-200/70'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{cat.icon}</span>
                </span>
                <div className="flex flex-col text-left min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[13.5px] font-bold whitespace-nowrap ${
                        isActive ? 'text-[#064E3B]' : 'text-[#141e18]'
                      }`}
                    >
                      {cat.name}
                    </span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    )}
                  </div>
                  <span className="text-[11px] text-[#6d7770] font-semibold whitespace-nowrap tabular-nums">
                    {liveCount > 0 ? `${liveCount} ${unitLabel}` : 'No arenas yet'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Control Strip */}
      <section className="p-3.5 sm:p-4 rounded-2xl bg-white/85 backdrop-blur-2xl shadow-[0_8px_32px_-4px_rgba(6,78,59,0.06)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 sm:gap-4 border border-amber-900/10 w-full min-w-0">
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full lg:w-auto min-w-0">
          {/* Date Trigger */}
          <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 rounded-xl bg-[#f7f5f2] border border-amber-900/10 w-full sm:w-auto">
            {(['Today', 'Tomorrow', 'Weekend'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDateFilter(d)}
                className={`px-2 sm:px-3.5 py-1.5 rounded-lg text-[12px] text-center transition-all whitespace-nowrap ${
                  dateFilter === d
                    ? 'bg-white shadow-sm font-bold text-[#064E3B] border border-amber-900/5'
                    : 'font-medium text-[#6d7770] hover:text-[#141e18] hover:bg-white/60'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Time Window Dropdown */}
          <div className="relative w-full sm:w-auto min-w-0">
            <button
              type="button"
              onClick={() => {
                setTimeWindowOpen((p) => !p);
                setPriceOpen(false);
              }}
              className="flex items-center justify-between sm:justify-start gap-2 px-3 py-2 rounded-xl bg-[#f7f5f2] text-[12px] text-[#141e18] border border-amber-900/10 hover:bg-white hover:border-amber-400 transition-all w-full sm:w-auto min-w-0"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-[18px] text-amber-600 shrink-0">
                  wb_twilight
                </span>
                <span className="font-semibold truncate">{timeWindow}</span>
              </span>
              <span className="material-symbols-outlined text-[16px] text-[#6d7770] shrink-0">
                expand_more
              </span>
            </button>
            {timeWindowOpen && (
              <div className="absolute left-0 mt-1.5 w-64 rounded-xl bg-white shadow-xl border border-amber-900/10 py-1 z-30">
                {[
                  'Morning (6 AM - 12 PM)',
                  'Afternoon (12 PM - 6 PM)',
                  'Prime Floodlights (6 PM - 12 AM)',
                ].map((win) => (
                  <button
                    key={win}
                    type="button"
                    onClick={() => {
                      setTimeWindow(win);
                      setTimeWindowOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[12px] font-semibold ${
                      timeWindow === win
                        ? 'bg-[#ECFDF5] text-[#064E3B]'
                        : 'text-[#3d4a43] hover:bg-[#f7f5f2]'
                    }`}
                  >
                    {win}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Price Budget Dropdown */}
          <div className="relative w-full sm:w-auto min-w-0">
            <button
              type="button"
              onClick={() => {
                setPriceOpen((p) => !p);
                setTimeWindowOpen(false);
              }}
              className="flex items-center justify-between sm:justify-start gap-2 px-3 py-2 rounded-xl bg-[#f7f5f2] text-[12px] text-[#141e18] border border-amber-900/10 hover:bg-white hover:border-amber-400 transition-all w-full sm:w-auto min-w-0"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-[18px] text-[#064E3B] shrink-0">
                  payments
                </span>
                <span className="font-semibold tabular-nums truncate">{priceRangeLabel}</span>
              </span>
              <span className="material-symbols-outlined text-[16px] text-[#6d7770] shrink-0">tune</span>
            </button>
            {priceOpen && (
              <div className="absolute left-0 mt-1.5 w-48 rounded-xl bg-white shadow-xl border border-amber-900/10 py-1 z-30">
                {[
                  { id: 'all', label: 'All Budgets (₹800 - ₹1,800)' },
                  { id: 'budget', label: 'Under ₹1,100/hr' },
                  { id: 'mid', label: '₹1,000 - ₹1,400/hr' },
                  { id: 'premium', label: 'Tournament ₹1,400+/hr' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPriceRange(p.id as typeof priceRange);
                      setPriceOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[12px] font-semibold ${
                      priceRange === p.id
                        ? 'bg-[#ECFDF5] text-[#064E3B]'
                        : 'text-[#3d4a43] hover:bg-[#f7f5f2]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Amenities Filter Toggles */}
          <div className="hidden xl:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFloodlightsOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer border ${
                floodlightsOnly
                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                  : 'bg-emerald-50 border-emerald-200/60 text-[#064E3B] hover:bg-emerald-100'
              }`}
            >
              <span className="material-symbols-outlined text-[16px] text-amber-500">bolt</span>
              <span>Floodlights</span>
            </button>
            <button
              type="button"
              onClick={() => setParkingOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer border ${
                parkingOnly
                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                  : 'bg-[#efeeeb] border-amber-900/10 text-[#3d4a43] hover:bg-white'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">local_parking</span>
              <span>Parking</span>
            </button>
          </div>
        </div>

        {/* Right Side Toolbar */}
        <div className="flex items-center justify-between lg:justify-end gap-4 w-full lg:w-auto">
          <span className="text-[12px] text-[#6d7770]">
            Showing{' '}
            <strong className="text-[#064E3B] font-extrabold tabular-nums">
              {filteredTurfs.length} Available {filteredTurfs.length === 1 ? 'Arena' : 'Arenas'}
            </strong>
          </span>
          <div className="flex items-center p-1 rounded-xl bg-[#f7f5f2] border border-amber-900/10">
            <button
              type="button"
              aria-label="Grid View"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-[#064E3B] shadow-sm border border-amber-900/5'
                  : 'text-[#6d7770] hover:text-[#064E3B]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">grid_view</span>
            </button>
            <button
              type="button"
              aria-label="Map View"
              onClick={() => setViewMode('map')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'map'
                  ? 'bg-white text-[#064E3B] shadow-sm border border-amber-900/5'
                  : 'text-[#6d7770] hover:text-[#064E3B]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">map</span>
            </button>
          </div>
        </div>
      </section>

      {/* Turf Catalog Grid */}
      {viewMode === 'grid' && (
        <section
          id="turfs-directory"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
        >
          {filteredTurfs.length === 0 ? (
            <div className="col-span-full p-10 rounded-3xl bg-white/85 border border-amber-900/10 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-[42px] text-[#6d7770]">
                search_off
              </span>
              <h3 className="text-[20px] font-bold text-[#064E3B]">
                No arenas match your current filters
              </h3>
              <p className="text-[14px] text-[#3d4a43] max-w-md">
                Try clearing the sport category, price cap, or amenity toggles to see all available
                floodlit turfs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSport('all');
                  setPriceRange('all');
                  setFloodlightsOnly(false);
                  setParkingOnly(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-[13px] font-bold hover:bg-[#065F46]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredTurfs.map((turf) => {
              const isFav = favoriteIds.includes(turf.id);
              const isHighlighted = turf.urgencyTag === 'Top Rated';
              return (
                <article
                  key={turf.id}
                  className={`group relative rounded-3xl bg-white/90 backdrop-blur-2xl shadow-[0_12px_36px_-6px_rgba(6,78,59,0.08)] hover:shadow-[0_24px_50px_-8px_rgba(6,78,59,0.20)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden border ${
                    isHighlighted
                      ? 'border-amber-400/40 hover:border-amber-400'
                      : 'border-amber-900/10 hover:border-emerald-500/40'
                  }`}
                >
                  {/* Media Area */}
                  <div
                    onClick={() => onSelectTurf(turf.id)}
                    className="relative w-full h-56 overflow-hidden cursor-pointer"
                  >
                    <TurfImage
                      src={turf.image}
                      alt={turf.name}
                      fallbackTitle={turf.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#022c22]/85 via-[#022c22]/20 to-transparent" />

                    {/* Top Row Badges */}
                    <div className="absolute top-4 inset-x-4 flex items-center justify-between">
                      <span
                        className={`px-3 py-1 rounded-full backdrop-blur-md text-[11px] font-bold shadow-md uppercase tracking-wider ${
                          isHighlighted
                            ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-white border border-amber-300/40'
                            : 'bg-[#064E3B]/90 text-amber-200 border border-amber-400/30'
                        }`}
                      >
                        {turf.badge}
                      </span>
                      <button
                        type="button"
                        aria-label={`Save ${turf.name} to favorites`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setAnimatingHeart(turf.id);
                          setTimeout(() => setAnimatingHeart(null), 500);
                          onToggleFavorite(turf.id);
                        }}
                        className={`w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-md transition-all duration-200 hover:scale-115 active:scale-90 border border-amber-900/10 ${
                          isFav ? 'text-rose-500' : 'text-[#3d4a43] hover:text-rose-500'
                        } ${animatingHeart === turf.id ? 'animate-heart-pop' : ''}`}
                      >
                        <span
                          className="material-symbols-outlined text-[20px]"
                          style={{
                            fontVariationSettings: isFav ? "'FILL' 1" : "'FILL' 0",
                          }}
                        >
                          favorite
                        </span>
                      </button>
                    </div>

                    {/* Bottom Quick Tags */}
                    <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-md text-[11px] font-bold text-[#141e18] border border-amber-900/10 shadow-sm whitespace-nowrap shrink-0">
                        <span
                          className="material-symbols-outlined text-amber-500 text-[15px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                        <span className="tabular-nums">{turf.rating}</span>
                        <span className="text-[#6d7770] font-normal tabular-nums">
                          ({turf.reviewCount}
                          <span className="hidden sm:inline"> reviews</span>)
                        </span>
                      </span>
                      {turf.urgencyTag && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider shadow-sm whitespace-nowrap shrink-0 ${
                            turf.urgencyTag === 'Value Deal'
                              ? 'bg-amber-100 border border-amber-300 text-amber-900'
                              : 'bg-amber-500 text-[#022c22]'
                          }`}
                        >
                          <span>{turf.urgencyTag}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3.5 min-w-0">
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectTurf(turf.id)}
                        className="text-left"
                      >
                        <h3 className="text-[19px] sm:text-[20px] font-bold text-[#141e18] group-hover:text-[#064E3B] transition-colors tracking-tight truncate">
                          {turf.name}
                        </h3>
                      </button>
                      <p className="flex items-center gap-1.5 text-[13px] sm:text-[14px] text-[#6d7770] min-w-0">
                        <span className="material-symbols-outlined text-[16px] text-[#064E3B] shrink-0">
                          location_on
                        </span>
                        <span className="truncate">{turf.location}</span>
                        <span className="shrink-0">•</span>
                        <span className="font-semibold text-[#064E3B] tabular-nums shrink-0">
                          {turf.distanceKm} km
                        </span>
                      </p>

                      {/* Feature Tag Rail */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                        {turf.tags.slice(0, 4).map((tag, idx) => (
                          <span
                            key={tag}
                            className={`px-2.5 py-1 rounded-lg text-[11px] leading-tight border ${
                              idx === 2
                                ? 'bg-emerald-50/90 border-emerald-200/70 text-[#064E3B] font-bold'
                                : 'bg-[#efeeeb]/90 border-amber-900/10 text-[#3d4a43] font-medium'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Amenities Bar (Overflow-safe Glass Strip) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 px-3 rounded-xl bg-white/70 backdrop-blur-md border border-amber-900/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[#3d4a43] min-w-0 flex-1">
                        {turf.amenities.slice(0, 3).map((am) => (
                          <span
                            key={am.label}
                            title={am.label}
                            className="inline-flex items-center gap-1 text-[11.5px] font-medium min-w-0"
                          >
                            <span className="material-symbols-outlined text-[16px] text-[#064E3B] shrink-0">
                              {am.icon}
                            </span>
                            <span className="truncate max-w-[82px]">{am.label}</span>
                          </span>
                        ))}
                      </div>
                      <span className="shrink-0 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/70 text-[10px] text-[#064E3B] font-bold uppercase tracking-wider whitespace-nowrap">
                        {turf.openLabel}
                      </span>
                    </div>

                    {/* Card Footer */}
                    {(() => {
                      const isShuttle =
                        turf.sports.includes('badminton') ||
                        turf.name.toLowerCase().includes('shuttle') ||
                        turf.name.toLowerCase().includes('settel');
                      const minRulePrice =
                        isShuttle && turf.pricingRules && turf.pricingRules.length > 0
                          ? Math.min(...turf.pricingRules.map((r) => r.priceRupees))
                          : turf.pricePerHour;
                      return (
                        <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-amber-900/10">
                          <div className="flex flex-col min-w-0">
                            <span className="text-[10.5px] text-[#6d7770] uppercase tracking-wider font-bold">
                              {isShuttle && turf.pricingRules && turf.pricingRules.length > 0
                                ? 'Members From'
                                : 'Starting at'}
                            </span>
                            <div className="flex items-baseline gap-1">
                              <span className="text-[22px] sm:text-[24px] text-[#064E3B] font-extrabold tabular-nums">
                                ₹{minRulePrice.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[11px] text-[#6d7770]">/ hour</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onBookTurf(turf.id)}
                            className="btn-shimmer inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-[13.5px] sm:text-[14px] font-bold shadow-md shadow-emerald-950/20 hover:bg-[#065F46] hover:scale-[1.03] active:scale-95 transition-all duration-200 border border-emerald-800 whitespace-nowrap shrink-0"
                          >
                            <span>Book Slot</span>
                            <span className="material-symbols-outlined text-[18px] text-amber-300">
                              calendar_add_on
                            </span>
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* Interactive Map Preview & Neighborhood Overview Bento */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className={`${
            viewMode === 'map' || mapExpanded ? 'lg:col-span-12' : 'lg:col-span-8'
          } rounded-3xl bg-white/85 backdrop-blur-2xl p-4 shadow-[0_8px_32px_-4px_rgba(6,78,59,0.06)] flex flex-col gap-4 border border-amber-900/10`}
        >
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
              </span>
              <h2 className="text-[20px] font-bold text-[#064E3B]">Interactive Turf Radar</h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#064E3B] uppercase tracking-wider">
                GPS Active
              </span>
            </div>
            <div className="flex items-center gap-3">
              {viewMode === 'map' && (
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className="text-[12px] font-bold text-[#064E3B] hover:underline"
                >
                  Back to Grid
                </button>
              )}
              <button
                type="button"
                onClick={() => setMapExpanded((v) => !v)}
                className="flex items-center gap-1 text-[12px] text-[#064E3B] font-bold hover:underline"
              >
                <span>{mapExpanded ? 'Compact Map' : 'Expand Map View'}</span>
                <span className="material-symbols-outlined text-[18px]">
                  {mapExpanded ? 'close_fullscreen' : 'open_in_full'}
                </span>
              </button>
            </div>
          </div>

          <div
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('button')) return;
              setIsDraggingMap(true);
              dragOriginRef.current = {
                x: e.clientX,
                y: e.clientY,
                panX: mapPan.x,
                panY: mapPan.y,
              };
            }}
            onPointerMove={(e) => {
              if (!isDraggingMap || !dragOriginRef.current) return;
              const dx = e.clientX - dragOriginRef.current.x;
              const dy = e.clientY - dragOriginRef.current.y;
              setMapPan({
                x: Math.max(-180, Math.min(180, dragOriginRef.current.panX + dx)),
                y: Math.max(-160, Math.min(160, dragOriginRef.current.panY + dy)),
              });
            }}
            onPointerUp={() => {
              setIsDraggingMap(false);
              dragOriginRef.current = null;
            }}
            onPointerLeave={() => {
              setIsDraggingMap(false);
              dragOriginRef.current = null;
            }}
            className={`relative w-full ${
              viewMode === 'map' || mapExpanded ? 'h-[420px]' : 'h-80'
            } rounded-2xl overflow-hidden shadow-inner border border-amber-900/10 transition-all duration-300 touch-none select-none ${
              isDraggingMap ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Unified Zoom + Pan Canvas (Background + Pins move & separate together) */}
            <div
              className="absolute inset-0 origin-center transition-transform duration-300 ease-out"
              style={{
                transform: `translate(${mapPan.x}px, ${mapPan.y}px) scale(${mapZoom})`,
              }}
            >
              <div
                className="w-full h-full bg-cover bg-center"
                style={{
                  backgroundImage: `url('${EXPLORE_RADAR_MAP_URL}')`,
                }}
              />

              {filteredTurfs.map((turf, i) => {
                const isGold = i % 2 === 1;
                const pinSlots = [
                  { top: '20%', left: '26%' },
                  { top: '24%', left: '72%' },
                  { top: '44%', left: '48%' },
                  { top: '58%', left: '24%' },
                  { top: '64%', left: '72%' },
                  { top: '80%', left: '46%' },
                ];
                const pos = pinSlots[i % pinSlots.length] || turf.mapPosition;
                const invScale = Number((1 / Math.sqrt(mapZoom)).toFixed(3));
                return (
                  <button
                    key={turf.id}
                    type="button"
                    onClick={() => onSelectTurf(turf.id)}
                    style={{
                      top: pos.top,
                      left: pos.left,
                      transform: `translate(-50%, -50%) scale(${invScale})`,
                    }}
                    className="absolute flex flex-col items-center cursor-pointer transition-transform duration-200 hover:z-30 z-20"
                  >
                    <div
                      className={`relative z-10 px-2.5 py-1 rounded-xl text-[10.5px] sm:text-[11px] font-bold shadow-lg flex items-center gap-1 border whitespace-nowrap ${
                        isGold
                          ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-[#022c22] border-amber-300'
                          : 'bg-gradient-to-r from-[#064E3B] to-[#065F46] text-white border-emerald-400/50'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[13px]">
                        {isGold ? 'sports_cricket' : 'sports_soccer'}
                      </span>
                      <span>
                        {turf.name.split(' ')[0]} • ₹{turf.pricePerHour.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div
                      className={`relative z-10 w-2.5 h-2.5 rotate-45 -mt-1.5 shadow-sm ${
                        isGold ? 'bg-amber-600' : 'bg-[#065F46]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-extrabold text-[#064E3B] shadow-sm border border-amber-900/10 z-20">
              {Math.round(mapZoom * 100)}% · Drag to pan
            </div>

            <div className="absolute bottom-3 right-3 flex flex-col gap-1.5 z-20">
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setMapZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
                className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md shadow-md text-[#064E3B] flex items-center justify-center hover:bg-emerald-50 active:scale-95 transition-all border border-amber-900/10"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setMapZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))}
                className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md shadow-md text-[#064E3B] flex items-center justify-center hover:bg-emerald-50 active:scale-95 transition-all border border-amber-900/10"
              >
                <span className="material-symbols-outlined text-[20px]">remove</span>
              </button>
              {(mapZoom !== 1 || mapPan.x !== 0 || mapPan.y !== 0) && (
                <button
                  type="button"
                  aria-label="Reset map"
                  onClick={() => {
                    setMapZoom(1);
                    setMapPan({ x: 0, y: 0 });
                  }}
                  className="w-9 h-9 rounded-xl bg-[#064E3B] text-white shadow-md flex items-center justify-center hover:bg-[#065F46] active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">my_location</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Side Bento: Match Finder & Weather */}
        <div
          className={`${
            viewMode === 'map' || mapExpanded ? 'lg:col-span-12 grid grid-cols-1 md:grid-cols-2' : 'lg:col-span-4 flex flex-col'
          } gap-6`}
        >
          <div className="flex-1 p-6 rounded-3xl bg-gradient-to-br from-[#F4EFEA] via-[#efeeeb] to-amber-100/40 shadow-[0_8px_32px_-4px_rgba(6,78,59,0.06)] flex flex-col justify-between border border-amber-900/10">
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-2xl bg-[#064E3B] text-amber-300 flex items-center justify-center shadow-md border border-emerald-800">
                <span className="material-symbols-outlined text-[22px]">groups</span>
              </div>
              <h3 className="text-[20px] font-bold text-[#141e18] pt-2">
                Missing a Striker or Keeper?
              </h3>
              <p className="text-[14px] text-[#3d4a43]">
                Broadcast an open invite to 4,200+ verified members across Madurai &amp; Bengaluru
                clubs for your 8:00 PM slot tonight.
              </p>
            </div>
            <div className="pt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !inviteBroadcasted;
                  setInviteBroadcasted(next);
                  onShowToast(
                    next
                      ? 'Open Match Invite broadcasted to nearby players!'
                      : 'Open Match Invite paused',
                    next ? 'campaign' : 'pause_circle'
                  );
                }}
                className={`btn-shimmer w-full py-3 px-4 rounded-xl text-white text-[14px] font-bold shadow-md transition-all duration-200 flex items-center justify-center gap-2 border ${
                  inviteBroadcasted
                    ? 'bg-emerald-600 border-emerald-400 ring-4 ring-emerald-400/25'
                    : 'bg-[#064E3B] hover:bg-[#065F46] border-emerald-800'
                }`}
              >
                <span className="material-symbols-outlined text-[18px] text-amber-300">
                  {inviteBroadcasted ? 'broadcast_on_personal' : 'person_add'}
                </span>
                <span>
                  {inviteBroadcasted
                    ? 'Broadcast Live! (3 Players Interested)'
                    : 'Create Open Match Invite'}
                </span>
              </button>
              <span className="text-center text-[11px] text-amber-800/80 font-bold uppercase tracking-wider">
                Matches fill up in 14 minutes avg.
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/90 shadow-sm flex items-center justify-between border border-amber-900/10 backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100/70 border border-amber-300/40 text-amber-800 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">wb_twilight</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[14px] font-bold text-[#141e18]">Clear Sky • 28°C</span>
                <span className="text-[11px] text-[#064E3B] font-semibold">
                  Optimal playing conditions tonight ({dateFilter})
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[#6d7770] text-[20px]">info</span>
          </div>
        </div>
      </section>
    </div>
  );
};
