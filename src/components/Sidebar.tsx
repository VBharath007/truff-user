'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BRAND_LOGO_URL, USER_AVATAR_URL } from '@/data/mockData';
import { TurfImage } from './TurfImage';

import type { AuthUser } from '@/context/TurfArenaContext';

interface SidebarProps {
  selectedTurfId: string;
  selectedCity: string;
  onChangeCity: (city: string) => void;
  upcomingCount: number;
  onOpenSettings: () => void;
  user?: AuthUser | null;
  onOpenAuth?: () => void;
  onLogout?: () => void;
}

const CITIES = ['All Regions', 'Bengaluru Central', 'Madurai Central'];

export const Sidebar: React.FC<SidebarProps> = ({
  selectedTurfId,
  selectedCity,
  onChangeCity,
  upcomingCount,
  onOpenSettings,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const pathname = usePathname();
  const [cityMenuOpen, setCityMenuOpen] = useState(false);

  const navItems = [
    {
      id: 'explore-turfs',
      href: '/',
      isActive: pathname === '/',
      label: 'Explore Turfs',
      icon: 'explore',
      iconBg: 'bg-emerald-50 border border-emerald-200/50',
      iconColor: 'text-[#064E3B]',
    },
    {
      id: 'my-bookings',
      href: '/my-bookings',
      isActive: pathname.startsWith('/my-bookings'),
      label: 'My Bookings',
      icon: 'confirmation_number',
      iconBg: 'bg-emerald-50 border border-emerald-200/50',
      iconColor: 'text-[#064E3B]',
    },
    {
      id: 'favorites-clubs',
      href: '/favorites-clubs',
      isActive: pathname.startsWith('/favorites-clubs'),
      label: 'Favorites & Clubs',
      icon: 'favorite',
      iconBg: 'bg-rose-50 border border-rose-200/50',
      iconColor: 'text-rose-600',
    },
  ];

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-72 z-50 flex-col justify-between p-4 bg-white/85 backdrop-blur-2xl shadow-[0_8px_32px_-4px_rgba(6,78,59,0.06)] border-r border-amber-900/10">
      <div className="flex flex-col gap-4">
        {/* Brand Header */}
        <Link
          href="/"
          className="flex items-center gap-2.5 px-1 py-1 group cursor-pointer text-left"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="Turf Arena Logo"
            className="h-9 w-9 rounded-xl object-contain shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105 shrink-0"
          />
          <div className="flex flex-col">
            <span className="text-[16px] leading-6 tracking-tight text-[#064E3B] font-extrabold whitespace-nowrap">
              Turf Arena
            </span>
            <span className="text-[11px] leading-[14px] text-[#064E3B] font-bold uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
              Country Club &amp; Arena <span className="text-amber-500">✦</span>
            </span>
          </div>
        </Link>

        {/* Location Selector */}
        <div className="px-1 relative">
          <button
            type="button"
            onClick={() => setCityMenuOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#f7f5f2]/90 backdrop-blur-md rounded-xl border border-amber-900/10 hover:border-emerald-600/40 hover:bg-white transition-all cursor-pointer shadow-xs"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="material-symbols-outlined text-[#064E3B] text-[18px]">
                location_on
              </span>
              <span className="text-[12px] leading-4 text-[#141e18] font-semibold truncate">
                {selectedCity}
              </span>
            </div>
            <span
              className={`material-symbols-outlined text-[#6d7770] text-[16px] transition-transform duration-200 ${
                cityMenuOpen ? 'rotate-180' : ''
              }`}
            >
              expand_more
            </span>
          </button>

          {cityMenuOpen && (
            <div className="absolute left-1 right-1 mt-1.5 rounded-xl bg-white shadow-xl border border-amber-900/10 py-1 z-50">
              {CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    onChangeCity(city);
                    setCityMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-[12px] font-semibold flex items-center justify-between transition-colors ${
                    selectedCity === city
                      ? 'bg-[#ECFDF5] text-[#064E3B]'
                      : 'text-[#3d4a43] hover:bg-[#f7f5f2]'
                  }`}
                >
                  <span>{city}</span>
                  {selectedCity === city && (
                    <span className="material-symbols-outlined text-[15px] text-[#064E3B]">
                      check
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5 mt-1" aria-label="Main Navigation">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              aria-current={item.isActive ? 'page' : undefined}
              className={`flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-xl text-[14px] leading-5 transition-all duration-200 group text-left whitespace-nowrap ${
                item.isActive
                  ? 'bg-[#064E3B] text-white shadow-[0_4px_16px_rgba(6,78,59,0.25)] font-bold'
                  : 'text-[#3d4a43] font-semibold hover:bg-emerald-50/70 hover:text-[#064E3B] hover:translate-x-1'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`flex items-center justify-center w-8 h-8 rounded-lg transition-transform duration-200 group-hover:scale-110 shrink-0 ${
                    item.isActive ? 'bg-white/15 text-amber-300' : `${item.iconBg} ${item.iconColor}`
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </span>
                <span className="tracking-wide truncate">{item.label}</span>
              </span>
              {item.id === 'my-bookings' && upcomingCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                    item.isActive
                      ? 'bg-amber-400 text-[#064E3B]'
                      : 'bg-[#D1FAE5] text-[#064E3B]'
                  }`}
                >
                  {upcomingCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      {/* Bottom Profile Card */}
      <div className="flex flex-col gap-1 pt-2">
        {user ? (
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/90 backdrop-blur-xl shadow-[0_4px_16px_-2px_rgba(6,78,59,0.06)] border border-amber-900/10 hover:border-emerald-600/30 transition-all">
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-2.5 min-w-0 text-left flex-1"
            >
              <div className="relative shrink-0">
                <TurfImage
                  src={user.avatarUrl || USER_AVATAR_URL}
                  alt={user.name}
                  fallbackTitle={user.name.slice(0, 2).toUpperCase()}
                  className="w-8 h-8 rounded-full object-cover ring-1 ring-amber-300"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[14px] text-[#141e18] font-bold leading-tight truncate">
                  {user.name}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider truncate ${
                    user.phoneVerified ? 'text-[#064E3B]' : 'text-[#B45309]'
                  }`}
                >
                  {user.phoneVerified ? 'Verified Player ✓' : 'Verify Mobile OTP'}
                </span>
              </div>
            </button>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                aria-label="Edit Profile & Settings"
                title="Edit Profile & Settings"
                onClick={onOpenSettings}
                className="text-[#6d7770] hover:text-[#064E3B] transition-all p-1.5 rounded-lg"
              >
                <span className="material-symbols-outlined text-[19px]">settings</span>
              </button>
              <button
                type="button"
                aria-label="Logout"
                title="Logout"
                onClick={onLogout}
                className="text-[#6d7770] hover:text-[#ba1a1a] transition-all p-1.5 rounded-lg"
              >
                <span className="material-symbols-outlined text-[19px]">logout</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#064E3B] text-white font-bold text-[13px] shadow-md hover:bg-[#065F46] transition-all"
          >
            <span className="material-symbols-outlined text-[18px] text-amber-300">login</span>
            <span>Sign In / Sign Up</span>
          </button>
        )}
      </div>
    </aside>
  );
};
