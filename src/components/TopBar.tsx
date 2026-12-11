'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { USER_AVATAR_URL } from '@/data/mockData';
import { TurfImage } from './TurfImage';

import type { AuthUser } from '@/context/TurfArenaContext';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedZone: string;
  onZoneChange: (zone: string) => void;
  selectedCity: string;
  onChangeCity?: (city: string) => void;
  selectedTurfId: string;
  onShowToast: (msg: string, icon?: string) => void;
  user?: AuthUser | null;
  onOpenAuth?: () => void;
  onOpenSettings?: () => void;
}

const ZONES = ['All Zones', 'Madurai', 'Koramangala', 'Indiranagar'];
const MOBILE_CITIES = ['Madurai Central', 'Bengaluru Central', 'All Regions'];

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Greenfield Arena • Court A Confirmed',
    time: 'Mon, Nov 18 · 7:00 PM',
    icon: 'confirmation_number',
  },
  {
    id: 'n2',
    title: 'Whitefield Strikers RSVP Open',
    time: 'Sat, Oct 26 · 12/14 Confirmed',
    icon: 'groups',
  },
  {
    id: 'n3',
    title: '15% Morning Match Promo: GREEN15',
    time: 'Valid 6 AM – 10 AM slots',
    icon: 'local_activity',
  },
];

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedZone,
  onZoneChange,
  selectedCity,
  onChangeCity,
  selectedTurfId,
  onShowToast,
  user,
  onOpenAuth,
  onOpenSettings,
}) => {
  const router = useRouter();
  const [zoneOpen, setZoneOpen] = useState(false);
  const [mobileCityOpen, setMobileCityOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 lg:h-20 z-40 bg-white/85 backdrop-blur-2xl shadow-[0_1px_12px_rgba(6,78,59,0.04)] border-b border-amber-900/10">
      {/* Desktop Top Bar */}
      <div className="hidden lg:flex w-full h-full px-8 items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1 max-w-2xl">
          <div className="relative w-full group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#6d7770] text-[20px] transition-colors group-focus-within:text-[#064E3B]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search turfs, 5-a-side football, box cricket, badminton..."
              className="w-full pl-11 pr-10 py-2.5 bg-[#f7f5f2]/80 backdrop-blur-md rounded-xl text-[#141e18] placeholder:text-[#6d7770] text-[14px] border border-amber-900/10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-emerald-600 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6d7770] hover:text-[#064E3B]"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>

          <div className="relative hidden xl:block">
            <button
              type="button"
              onClick={() => setZoneOpen((p) => !p)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-white/90 backdrop-blur-md rounded-xl text-[#141e18] border border-amber-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer hover:border-amber-400 hover:shadow-md transition-all whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-amber-600 text-[18px]">
                my_location
              </span>
              <span className="text-[12px] font-semibold">{selectedZone}</span>
              <span className="material-symbols-outlined text-[#6d7770] text-[16px]">
                arrow_drop_down
              </span>
            </button>

            {zoneOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white shadow-xl border border-amber-900/10 py-1 z-50">
                {ZONES.map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => {
                      onZoneChange(z);
                      setZoneOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[12px] font-semibold flex items-center justify-between ${
                      selectedZone === z
                        ? 'bg-[#ECFDF5] text-[#064E3B]'
                        : 'text-[#3d4a43] hover:bg-[#f7f5f2]'
                    }`}
                  >
                    <span>{z}</span>
                    {selectedZone === z && (
                      <span className="material-symbols-outlined text-[15px]">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <Link
            href={`/slot-booking?turf=${selectedTurfId}`}
            className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-[#064E3B] to-[#065F46] text-white text-[14px] rounded-xl shadow-lg shadow-emerald-900/25 hover:scale-[1.03] active:scale-95 transition-all duration-200 font-bold border border-emerald-400/30 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-amber-300">
              sports_score
            </span>
            <span>Book a Turf</span>
          </Link>

          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotifOpen((p) => !p)}
              className="relative p-2 rounded-xl text-[#3d4a43] hover:bg-[#eae7e2] hover:text-[#064E3B] transition-all"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white shadow-2xl border border-amber-900/10 p-3 z-50">
                <div className="flex items-center justify-between px-2 pb-2 border-b border-amber-900/10">
                  <span className="text-[13px] font-bold text-[#064E3B]">Arena Alerts</span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onShowToast('All notifications marked read', 'done_all');
                    }}
                    className="text-[11px] font-semibold text-amber-700 hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="flex flex-col gap-1 pt-2">
                  {NOTIFICATIONS.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        router.push('/my-bookings');
                      }}
                      className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#f7f5f2] text-left transition-colors"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#064E3B] flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]">{n.icon}</span>
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[12px] font-bold text-[#141e18] leading-snug">
                          {n.title}
                        </span>
                        <span className="text-[11px] text-[#6d7770]">{n.time}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {user ? (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-2 pl-1 shrink-0"
              aria-label="Open Profile & Settings"
              title={`${user.name} (${user.phoneVerified ? 'Verified' : 'Verify OTP'})`}
            >
              <TurfImage
                src={user.avatarUrl || USER_AVATAR_URL}
                alt={user.name}
                fallbackTitle={user.name.slice(0, 2).toUpperCase()}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-amber-300 hover:scale-110 transition-transform"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3.5 py-2 rounded-xl bg-[#F4EFEA] hover:bg-[#e8e1d8] text-[#064E3B] text-[13px] font-bold border border-amber-900/15 transition-all whitespace-nowrap"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile Top Bar (< lg) */}
      <div className="flex lg:hidden w-full h-full px-3.5 items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 text-left min-w-0 shrink">
          <img
            src="/turf-arena-logo.svg"
            alt="Turf Arena Logo"
            className="w-8 h-8 rounded-xl object-contain shadow-sm shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-[15px] text-[#064E3B] tracking-tight font-extrabold leading-tight whitespace-nowrap truncate">
              Turf Arena
            </span>
            <span className="text-[9px] text-[#D97706] tracking-wider uppercase font-bold whitespace-nowrap truncate">
              Book · Play · Repeat
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 relative shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setMobileCityOpen((p) => !p)}
              className="h-8 px-2.5 flex items-center gap-1 text-[#064E3B] rounded-full bg-[#F4EFEA]/90 text-[11.5px] font-bold border border-amber-900/10 whitespace-nowrap shrink-0 shadow-xs"
            >
              <span className="material-symbols-outlined text-[15px] shrink-0">location_on</span>
              <span className="max-w-[72px] truncate">{selectedCity.split(' ')[0]}</span>
              <span className="material-symbols-outlined text-[14px] shrink-0">expand_more</span>
            </button>
            {mobileCityOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white shadow-xl border border-amber-900/10 py-1 z-50">
                {MOBILE_CITIES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      onChangeCity?.(city);
                      setMobileCityOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[12px] font-semibold flex items-center justify-between ${
                      selectedCity === city
                        ? 'bg-[#ECFDF5] text-[#064E3B]'
                        : 'text-[#3d4a43] hover:bg-[#f7f5f2]'
                    }`}
                  >
                    <span>{city}</span>
                    {selectedCity === city && (
                      <span className="material-symbols-outlined text-[15px]">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
          {user ? (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Profile Settings"
              className="w-8 h-8 rounded-full bg-[#064E3B] flex items-center justify-center shadow-sm shrink-0 ring-2 ring-amber-300/80"
            >
              <TurfImage
                src={user.avatarUrl || USER_AVATAR_URL}
                alt={user.name}
                fallbackTitle={user.name.slice(0, 2).toUpperCase()}
                className="w-8 h-8 rounded-full object-cover"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="h-8 px-3 rounded-full bg-gradient-to-r from-[#064E3B] to-[#065F46] text-white text-[11.5px] font-bold whitespace-nowrap shrink-0 shadow-sm border border-emerald-400/20"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
