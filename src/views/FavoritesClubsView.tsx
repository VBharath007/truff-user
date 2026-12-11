'use client';

import React, { useMemo, useState } from 'react';
import { Club, ClubFixture, Turf } from '../types/turf';
import { FAVORITE_TURF_IMAGES } from '../data/mockData';
import { TurfImage } from '../components/TurfImage';

interface FavoritesClubsViewProps {
  turfs: Turf[];
  favoriteIds: string[];
  onToggleFavorite: (turfId: string) => void;
  clubs: Club[];
  onCreateClub: (club: Club) => void;
  fixtures: ClubFixture[];
  onToggleRsvp: (fixtureId: string) => void;
  onOpenClubhouse: (club: Club) => void;
  onBookTurf: (turfId: string) => void;
  onExploreTurfs: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

type FilterMode = 'all' | 'turfs' | 'clubs';
type SortMode = 'Recently Active' | 'Highest Rated' | 'Alphabetical';

export const FavoritesClubsView: React.FC<FavoritesClubsViewProps> = ({
  turfs,
  favoriteIds,
  onToggleFavorite,
  clubs,
  onCreateClub,
  fixtures,
  onToggleRsvp,
  onOpenClubhouse,
  onBookTurf,
  onExploreTurfs,
  onShowToast,
}) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [localQuery, setLocalQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('Recently Active');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [heartPopId, setHeartPopId] = useState<string | null>(null);

  // Create Club Modal
  const [createClubOpen, setCreateClubOpen] = useState(false);
  const [newClubName, setNewClubName] = useState('');
  const [newClubSport, setNewClubSport] = useState('Football (Soccer)');
  const [newClubArena, setNewClubArena] = useState('Greenfield Arena');
  const [newClubInvites, setNewClubInvites] = useState('');

  const favoriteTurfs = useMemo(() => {
    const q = localQuery.toLowerCase().trim();
    const list = turfs.filter(
      (t) =>
        favoriteIds.includes(t.id) &&
        (!q ||
          t.name.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q)))
    );

    if (sortMode === 'Highest Rated') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (sortMode === 'Alphabetical') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [turfs, favoriteIds, localQuery, sortMode]);

  const visibleClubs = useMemo(() => {
    const q = localQuery.toLowerCase().trim();
    const list = clubs.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.sport.toLowerCase().includes(q) ||
        c.homeArena.toLowerCase().includes(q)
    );
    if (sortMode === 'Alphabetical') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [clubs, localQuery, sortMode]);

  const totalMembers = clubs.reduce((sum, c) => sum + c.memberCount, 0);

  const handleHeartClick = (turfId: string) => {
    setHeartPopId(turfId);
    setTimeout(() => setHeartPopId(null), 450);
    onToggleFavorite(turfId);
  };

  const handleCreateClubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newClubName.trim();
    if (!trimmed) return;
    const words = trimmed.split(/\s+/);
    const initials = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    const inviteCount = newClubInvites
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean).length;

    const created: Club = {
      id: `club-${Date.now()}`,
      initials: initials || 'TA',
      name: trimmed,
      roleDivision: 'Founder • Premier Club',
      statusLabel: 'Active',
      statusTone: 'emerald',
      nextFixtureLabel: 'Next Practice Session',
      nextFixtureText: `Sat, 7:00 PM • ${newClubArena}`,
      memberCount: Math.max(4, 1 + inviteCount),
      avatars: ['AK', initials || 'CL', 'PR'],
      crestBg: 'bg-[#064E3B]',
      crestText: 'text-[#FEF3C7]',
      sport: newClubSport,
      homeArena: newClubArena,
    };

    onCreateClub(created);
    setNewClubName('');
    setNewClubInvites('');
    setCreateClubOpen(false);
    onShowToast(`Club "${created.name}" established and roster registered!`, 'groups');
  };

  return (
    <div className="flex flex-col w-full relative fade-in-up">
      {/* Hero Header & Metrics Banner */}
      <div className="w-full flex flex-col xl:flex-row xl:items-end justify-between gap-4 mb-6">
        <div className="flex flex-col gap-1 max-w-2xl">
          <div className="flex items-center gap-1.5 text-[#064E3B]">
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span className="text-[11px] uppercase tracking-widest text-[#064E3B] font-bold">
              Country Club &amp; Stadium Pavilion
            </span>
          </div>
          <h1 className="text-[28px] sm:text-[32px] leading-tight text-[#064E3B] font-bold tracking-tight">
            Favorites &amp; Athletic Clubs
          </h1>
          <p className="text-[14px] text-[#3d4a43]">
            Curate your personal roster of championship pitches, manage premier country-club squads,
            and synchronize match schedules with a single tap.
          </p>
        </div>

        {/* Live Indicator Badges + Create Club */}
        <div className="flex items-center flex-wrap gap-2.5">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 shadow-sm backdrop-blur-xl border border-amber-900/10">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e9c349] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#735c00]" />
            </span>
            <span className="text-[12px] text-[#141e18] font-semibold">
              {fixtures.length} Matches Scheduled This Week
            </span>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 shadow-sm backdrop-blur-xl border border-amber-900/10">
            <span className="material-symbols-outlined text-[#064E3B] text-[18px]">group</span>
            <span className="text-[18px] text-[#064E3B] font-extrabold tabular-nums">
              {totalMembers}
            </span>
            <span className="text-[12px] text-[#3d4a43] font-medium">Active Squadmates</span>
          </div>

          <button
            type="button"
            onClick={() => setCreateClubOpen(true)}
            className="btn-shimmer flex items-center gap-1.5 px-4 py-2.5 bg-[#064E3B] text-[#FEF3C7] rounded-xl text-[13px] font-bold shadow-lg hover:bg-[#065F46] active:scale-95 transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px]">add_circle</span>
            <span>Create Club</span>
          </button>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="w-full flex flex-col md:flex-row items-center justify-between gap-3 p-2.5 rounded-xl bg-white/85 backdrop-blur-xl shadow-sm mb-6 border border-amber-900/10">
        <div className="flex items-center gap-1 w-full md:w-auto p-1 rounded-xl bg-[#f7f5f2] overflow-x-auto scrollbar-none">
          {(
            [
              {
                id: 'all',
                label: `All Saved (${favoriteIds.length + clubs.length})`,
              },
              {
                id: 'turfs',
                label: `Favorite Turfs (${favoriteIds.length})`,
              },
              {
                id: 'clubs',
                label: `My Clubs (${clubs.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-4 py-2 rounded-lg text-[12px] font-bold transition-all whitespace-nowrap ${
                filterMode === tab.id
                  ? 'bg-[#064E3B] text-[#FEF3C7] shadow-sm'
                  : 'text-[#3d4a43] hover:text-[#064E3B] hover:bg-white/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#6d7770] text-[18px]">
              search
            </span>
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search by venue, pitch or club..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F4EFEA]/80 text-[#141e18] placeholder:text-[#6d7770] text-[13px] focus:bg-white focus:outline-none focus:shadow-md border border-amber-900/10 transition-all"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setSortMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white shadow-sm text-[12px] text-[#141e18] font-semibold hover:text-[#064E3B] border border-amber-900/10 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[#D4AF37] text-[18px]">tune</span>
              <span>Sort: {sortMode}</span>
              <span className="material-symbols-outlined text-[#6d7770] text-[16px]">
                expand_more
              </span>
            </button>

            {sortMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 py-1 rounded-xl bg-white shadow-xl border border-amber-900/10 z-30 flex flex-col">
                {(['Recently Active', 'Highest Rated', 'Alphabetical'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSortMode(opt);
                      setSortMenuOpen(false);
                      onShowToast(`Sorted by ${opt}`, 'sort');
                    }}
                    className={`w-full text-left px-4 py-2 text-[13px] transition-colors ${
                      sortMode === opt
                        ? 'bg-[#ECFDF5] text-[#064E3B] font-bold'
                        : 'text-[#141e18] hover:bg-[#f7f5f2]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 1: Favorite Turfs & Arenas */}
      {filterMode !== 'clubs' && (
        <section className="w-full flex flex-col gap-4 mb-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#D1FAE5] text-[#064E3B]">
                <span className="material-symbols-outlined text-[20px]">stadium</span>
              </span>
              <h2 className="text-[20px] font-bold text-[#064E3B]">
                Verified Championship Arenas
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#eae7e2] text-[11px] text-[#3d4a43] font-bold tabular-nums">
                {favoriteTurfs.length} Venues
              </span>
            </div>
            <button
              type="button"
              onClick={onExploreTurfs}
              className="text-[13px] text-[#064E3B] font-semibold hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Explore All Turfs</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>

          {favoriteTurfs.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white/80 text-center border border-amber-900/10">
              <p className="text-[14px] text-[#3d4a43] mb-3">
                No favorite turfs match your current filter.
              </p>
              <button
                type="button"
                onClick={onExploreTurfs}
                className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-[13px] font-bold"
              >
                Discover Venues
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favoriteTurfs.map((turf) => {
                const displayImg = FAVORITE_TURF_IMAGES[turf.id] || turf.image;
                return (
                  <article
                    key={turf.id}
                    className="group relative flex flex-col rounded-xl bg-white/90 backdrop-blur-xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden border border-amber-900/10"
                  >
                    <div className="relative w-full h-52 overflow-hidden bg-[#efeeeb]">
                      <TurfImage
                        src={displayImg}
                        alt={turf.name}
                        fallbackTitle={turf.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#064E3B]/80 via-transparent to-black/20" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] text-[#064E3B] font-bold tracking-wider shadow-sm flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#065F46] animate-pulse" />
                          {turf.badge}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${turf.name} from favorites`}
                          onClick={() => handleHeartClick(turf.id)}
                          className={`w-9 h-9 rounded-full bg-white/95 backdrop-blur-md flex items-center justify-center text-[#ba1a1a] hover:bg-white shadow-md transition-transform ${
                            heartPopId === turf.id ? 'animate-heart-pop' : ''
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-[20px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            favorite
                          </span>
                        </button>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[#FEF3C7]">
                        <div className="flex items-center gap-1">
                          <span
                            className="material-symbols-outlined text-[#F59E0B] text-[18px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            star
                          </span>
                          <span className="text-[16px] text-white font-bold tabular-nums">
                            {turf.rating}
                          </span>
                          <span className="text-[11px] text-white/80 tabular-nums">
                            ({turf.reviewCount} reviews)
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-[#064E3B]/85 backdrop-blur-sm text-[11px] text-[#D1FAE5] font-semibold">
                          • {turf.urgencyTag || turf.openLabel}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[18px] text-[#064E3B] font-bold truncate">
                            {turf.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[11px] text-[#065F46] font-bold shrink-0">
                            Verified
                          </span>
                        </div>
                        <p className="text-[13px] text-[#3d4a43] flex items-center gap-1 mt-1">
                          <span className="material-symbols-outlined text-[#6d7770] text-[16px]">
                            location_on
                          </span>
                          {turf.location}
                        </p>
                        <div className="flex items-center gap-1.5 mt-3 flex-wrap">
                          {turf.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-1 rounded-md bg-[#f7f5f2] text-[11px] text-[#141e18] font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-[#6d7770] uppercase tracking-wider font-bold">
                            Member Rate
                          </span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-[22px] text-[#064E3B] font-extrabold tabular-nums">
                              ₹{turf.pricePerHour.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[11px] text-[#6d7770]">/ hr</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onBookTurf(turf.id)}
                          className="btn-shimmer px-4 py-2.5 rounded-xl bg-[#064E3B] text-[#FEF3C7] text-[13px] font-bold shadow-md hover:bg-[#065F46] active:scale-95 transition-all whitespace-nowrap"
                        >
                          Book Pitch
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: My Clubs & Athletic Groups */}
      {filterMode !== 'turfs' && (
        <section className="w-full flex flex-col gap-4 mb-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#ffe088]/60 text-[#735c00]">
                <span className="material-symbols-outlined text-[20px]">groups</span>
              </span>
              <h2 className="text-[20px] font-bold text-[#064E3B]">My Athletic Clubs &amp; Squads</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#eae7e2] text-[11px] text-[#3d4a43] font-bold tabular-nums">
                {visibleClubs.length} Clubs Managed
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                onShowToast('Squad invite link copied to clipboard!', 'person_add');
              }}
              className="text-[13px] text-[#735c00] font-semibold hover:text-[#064E3B] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              <span>Quick Invite Link</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleClubs.map((club) => (
              <article
                key={club.id}
                className="group relative flex flex-col justify-between p-5 rounded-xl bg-white/90 backdrop-blur-xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-amber-900/10"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl ${club.crestBg} ${club.crestText} flex items-center justify-center text-[18px] font-extrabold shadow-md shrink-0`}
                      >
                        {club.initials}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <h3 className="text-[18px] text-[#064E3B] font-bold truncate">
                          {club.name}
                        </h3>
                        <span className="text-[11px] text-[#735c00] font-bold uppercase tracking-wider">
                          {club.roleDivision}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 shrink-0 ${
                        club.statusTone === 'emerald'
                          ? 'bg-[#D1FAE5] text-[#064E3B]'
                          : 'bg-[#FEF3C7] text-[#735c00]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          club.statusTone === 'emerald' ? 'bg-[#065F46]' : 'bg-[#F59E0B]'
                        }`}
                      />
                      {club.statusLabel}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F4EFEA]/85 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#D97706] text-[18px]">
                      schedule
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] text-[#6d7770] uppercase tracking-wider font-bold">
                        {club.nextFixtureLabel}
                      </span>
                      <span className="text-[12px] text-[#064E3B] font-bold truncate">
                        {club.nextFixtureText}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center -space-x-2">
                      {club.avatars.map((av, idx) => (
                        <div
                          key={`${club.id}-${av}-${idx}`}
                          className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center ring-2 ring-white ${
                            idx === 0
                              ? 'bg-[#064E3B] text-[#FEF3C7]'
                              : idx === 1
                                ? 'bg-[#065F46] text-white'
                                : 'bg-[#ffe088] text-[#241a00]'
                          }`}
                        >
                          {av}
                        </div>
                      ))}
                      <div className="w-8 h-8 rounded-full bg-[#eae7e2] text-[#3d4a43] text-xs font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                        +{Math.max(1, club.memberCount - 3)}
                      </div>
                    </div>
                    <span className="text-[11px] text-[#3d4a43] font-semibold tabular-nums">
                      {club.memberCount} Members
                    </span>
                  </div>
                </div>

                <div className="pt-4 mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenClubhouse(club)}
                    className="flex-1 py-2.5 rounded-xl bg-[#f7f5f2] hover:bg-[#efeeeb] text-[12px] text-[#064E3B] font-bold transition-all text-center"
                  >
                    View Clubhouse
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onShowToast(
                        `Roster invite dispatched to ${club.name} standby squad members.`,
                        'send'
                      )
                    }
                    className="px-4 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-[#FEF3C7] text-[12px] font-bold shadow-sm transition-all active:scale-95 flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">send</span>
                    <span>Roster</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 3: Weekly Activity Digest & Match Sync Schedule */}
      <section className="w-full rounded-xl bg-white/85 backdrop-blur-xl p-5 sm:p-6 shadow-sm mb-4 border border-amber-900/10">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-4">
          <div className="flex flex-col">
            <span className="text-[11px] text-[#735c00] font-bold uppercase tracking-wider">
              Tournament &amp; Squad Activity
            </span>
            <h3 className="text-[20px] font-bold text-[#064E3B]">
              Upcoming Saved Fixtures &amp; Club Sessions
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#6d7770]">Calendar Sync:</span>
            <span className="px-2.5 py-1 rounded-md bg-[#D1FAE5] text-[#064E3B] text-[11px] font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">sync</span>
              Google Calendar Connected
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="text-[#6d7770] text-[11px] uppercase tracking-wider border-b border-amber-900/10">
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Club / Squad</th>
                <th className="py-2.5 px-3">Arena &amp; Pitch</th>
                <th className="py-2.5 px-3">Format</th>
                <th className="py-2.5 px-3">Squad Attendance</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-[#141e18]">
              {fixtures.map((fix) => {
                const pct = Math.min(100, Math.round((fix.inCount / fix.totalCount) * 100));
                return (
                  <tr
                    key={fix.id}
                    className="hover:bg-[#f7f5f2]/70 transition-colors border-b border-amber-900/5 last:border-0"
                  >
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-[12px] text-[#064E3B] font-bold">
                          {fix.dateLabel}
                        </span>
                        <span className="text-[11px] text-[#6d7770]">{fix.timeLabel}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-bold whitespace-nowrap">{fix.clubName}</td>
                    <td className="py-3 px-3 text-[#3d4a43] whitespace-nowrap">
                      {fix.arenaPitch}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-[#eae7e2] text-[11px] font-semibold">
                        {fix.format}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 rounded-full bg-[#eae7e2] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct >= 80 ? 'bg-[#065F46]' : 'bg-[#F59E0B]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[#064E3B] font-bold tabular-nums">
                          {fix.inCount}/{fix.totalCount} In
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleRsvp(fix.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                          fix.rsvpConfirmed
                            ? 'bg-[#064E3B] text-[#FEF3C7]'
                            : 'bg-[#D1FAE5] text-[#064E3B] hover:bg-[#064E3B] hover:text-white'
                        }`}
                      >
                        {fix.rsvpConfirmed ? 'Confirmed ✓' : 'Confirm RSVP'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Club Modal */}
      {createClubOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Establish Athletic Club"
          onClick={() => setCreateClubOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl p-6 flex flex-col gap-4 fade-in-up"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#064E3B] text-[#FEF3C7]">
                  <span className="material-symbols-outlined text-[20px]">groups</span>
                </span>
                <h3 className="text-[20px] font-bold text-[#064E3B]">Establish Athletic Club</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateClubOpen(false)}
                className="text-[#6d7770] hover:text-[#064E3B] p-1"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>
            <p className="text-[13px] text-[#3d4a43]">
              Form your club roster, organize tournament fixtures, split slot reservations, and
              unlock group concierge rates at verified venues.
            </p>
            <form onSubmit={handleCreateClubSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-[#141e18] font-semibold">Club Name</label>
                <input
                  type="text"
                  required
                  value={newClubName}
                  onChange={(e) => setNewClubName(e.target.value)}
                  placeholder="e.g. Indiranagar Padel Syndicate"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEA] text-[#141e18] text-[14px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-[#141e18] font-semibold">Primary Sport</label>
                  <select
                    value={newClubSport}
                    onChange={(e) => setNewClubSport(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F4EFEA] text-[#141e18] text-[13px] focus:outline-none"
                  >
                    <option>Football (Soccer)</option>
                    <option>Box Cricket</option>
                    <option>Lawn Tennis / Padel</option>
                    <option>Badminton</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-[#141e18] font-semibold">Home Arena</label>
                  <select
                    value={newClubArena}
                    onChange={(e) => setNewClubArena(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F4EFEA] text-[#141e18] text-[13px] focus:outline-none"
                  >
                    <option>Greenfield Arena</option>
                    <option>Royal Striker Pitch</option>
                    <option>Arena 7 Sports Hub</option>
                    <option>Skyline Sports Hub</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-[#141e18] font-semibold">
                  Squad Invitations (Comma separated)
                </label>
                <input
                  type="text"
                  value={newClubInvites}
                  onChange={(e) => setNewClubInvites(e.target.value)}
                  placeholder="captain@arena.com, player2@club.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEA] text-[#141e18] text-[14px] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateClubOpen(false)}
                  className="px-4 py-2 rounded-xl text-[#3d4a43] text-[13px] font-semibold hover:bg-[#efeeeb]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-[#FEF3C7] text-[13px] font-bold shadow-md hover:bg-[#065F46]"
                >
                  Establish Club
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
