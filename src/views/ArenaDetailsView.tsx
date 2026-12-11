'use client';

import React, { useState } from 'react';
import { ARENA_LOCATION_MAP_URL } from '../data/mockData';
import { Turf } from '../types/turf';
import { TurfImage } from '../components/TurfImage';

interface ArenaDetailsViewProps {
  turf: Turf;
  isFavorite: boolean;
  onToggleFavorite: (turfId: string) => void;
  onBackToExplore: () => void;
  onProceedToSlots: (slotLabel: string, slotPrice: number) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

const QUICK_SLOTS = [
  { period: 'Evening', time: '06:00 PM', full: '06:00 PM - 07:00 PM', price: 1200 },
  { period: 'Prime Peak', time: '07:00 PM', full: '07:00 PM - 08:00 PM', price: 1200 },
  { period: 'Night Rush', time: '08:00 PM', full: '08:00 PM - 09:00 PM', price: 1400 },
];

export const ArenaDetailsView: React.FC<ArenaDetailsViewProps> = ({
  turf,
  isFavorite,
  onToggleFavorite,
  onBackToExplore,
  onProceedToSlots,
  onShowToast,
}) => {
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'about' | 'pricing' | 'cancellation' | 'rules'>(
    'about'
  );
  const [selectedQuickSlotIdx, setSelectedQuickSlotIdx] = useState(1);
  const [shareTooltipVisible, setShareTooltipVisible] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);

  const currentGalleryItem = turf.gallery[galleryIndex] || turf.gallery[0];
  const selectedSlot = QUICK_SLOTS[selectedQuickSlotIdx];

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareTooltipVisible(true);
    setTimeout(() => setShareTooltipVisible(false), 2000);
  };

  const handleCopyPromo = () => {
    navigator.clipboard?.writeText('GREEN15');
    setCopiedPromo(true);
    onShowToast('Promo code GREEN15 copied to clipboard', 'local_activity');
    setTimeout(() => setCopiedPromo(false), 2000);
  };

  return (
    <div className="flex flex-col w-full fade-in-up">
      {/* Breadcrumb Bar & Quick Venue Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[#3d4a43] text-[12px]">
          <button
            type="button"
            onClick={onBackToExplore}
            className="hover:text-[#064E3B] transition-colors flex items-center gap-1 font-semibold group"
          >
            <span className="material-symbols-outlined text-[16px] text-[#064E3B] group-hover:-translate-x-0.5 transition-transform">
              sports_soccer
            </span>
            <span>Explore Turfs</span>
          </button>
          <span className="material-symbols-outlined text-[#6d7770] text-[14px]">
            chevron_right
          </span>
          <span className="font-semibold">{turf.city}</span>
          <span className="material-symbols-outlined text-[#6d7770] text-[14px]">
            chevron_right
          </span>
          <span className="text-[#064E3B] font-bold bg-white/80 border border-amber-900/10 px-2.5 py-0.5 rounded-lg shadow-xs">
            {turf.name}
          </span>
        </nav>

        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={handleShare}
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 hover:bg-white text-[#141e18] shadow-xs text-[12px] font-semibold border border-white/80 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[#6d7770] text-[18px]">share</span>
            <span>Share</span>
            {shareTooltipVisible && (
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-[#064E3B] text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow-lg whitespace-nowrap z-30">
                Link Copied!
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setHeartAnim(true);
              setTimeout(() => setHeartAnim(false), 600);
              onToggleFavorite(turf.id);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 hover:bg-white shadow-xs text-[12px] font-bold border border-white/80 transition-all active:scale-90 ${
              isFavorite ? 'text-rose-600 bg-rose-50' : 'text-[#3d4a43]'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] ${
                heartAnim ? 'animate-heart-pop' : ''
              }`}
              style={{ fontVariationSettings: isFavorite ? "'FILL' 1" : "'FILL' 0" }}
            >
              favorite
            </span>
            <span className="tabular-nums">{isFavorite ? '1.4k' : '1.39k'}</span>
          </button>

          <div className="h-6 w-px bg-amber-900/15 mx-1 hidden sm:block" />

          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-amber-950 border border-amber-300 text-[11px] font-bold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#D97706]" />
            <span>Open Till Midnight</span>
          </span>
        </div>
      </div>

      {/* Arena Header & Gallery Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 items-start">
        {/* Media Gallery (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          <div className="relative w-full h-[320px] sm:h-[380px] xl:h-[440px] rounded-2xl overflow-hidden shadow-xl group bg-[#efeeeb] border border-white/80">
            <div className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-gradient-to-br from-[#FEF3C7]/40 via-emerald-200/20 to-transparent blur-2xl pointer-events-none animate-floodlight z-10" />
            <TurfImage
              src={currentGalleryItem.src}
              alt={currentGalleryItem.alt}
              fallbackTitle={turf.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#022c22]/90 via-[#022c22]/25 to-black/35 pointer-events-none" />

            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-20">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#064E3B]/95 backdrop-blur-md text-white text-[11px] font-bold shadow-md border border-[#065F46]/50">
                <span
                  className="material-symbols-outlined text-[#D4AF37] text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                <span>Verified Listing</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#FEF3C7] border border-amber-300/30 text-[11px] font-bold shadow-sm">
                <span className="material-symbols-outlined text-[#D97706] text-[16px]">stars</span>
                <span>{turf.badge}</span>
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between z-20">
              <div className="text-white drop-shadow-md">
                <span className="inline-block text-[11px] tracking-widest uppercase text-[#D4AF37] font-extrabold mb-1">
                  Pitch 01 · Full Field 5v5 / 6v6
                </span>
                <p className="text-[18px] sm:text-[20px] text-white font-extrabold leading-tight">
                  High Performance All-Weather AstroTurf
                </p>
              </div>
              <span className="px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-white text-[12px] font-semibold flex items-center gap-1.5 border border-white/20 tabular-nums shrink-0">
                <span className="material-symbols-outlined text-[16px] text-[#FEF3C7]">
                  photo_library
                </span>
                <span>
                  {galleryIndex + 1} / {turf.gallery.length}
                </span>
              </span>
            </div>
          </div>

          {/* Thumbnail Selector Strip */}
          <div className="grid grid-cols-5 gap-2">
            {turf.gallery.map((item, idx) => {
              const isSelected = idx === galleryIndex;
              return (
                <button
                  key={item.thumbLabel}
                  type="button"
                  onClick={() => setGalleryIndex(idx)}
                  className={`group relative aspect-video rounded-xl overflow-hidden bg-[#e2e5e1] shadow-sm transition-all duration-200 ${
                    isSelected
                      ? 'ring-2 ring-[#064E3B] ring-offset-2 ring-offset-[#FAF8F5] scale-[1.02]'
                      : 'opacity-80 hover:opacity-100 hover:scale-[1.03]'
                  }`}
                >
                  <TurfImage
                    src={item.src}
                    alt={item.alt}
                    fallbackTitle={item.thumbLabel}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-[#064E3B]/20" />
                  <span className="absolute bottom-1 left-1.5 text-[11px] text-white font-bold drop-shadow">
                    {item.thumbLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Overview, Pricing & Quick Slots (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-6 rounded-2xl bg-white/85 shadow-lg flex flex-col gap-4 backdrop-blur-2xl border border-white/80 relative">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[#B45309] text-[11px] font-extrabold uppercase tracking-widest">
                  <span className="material-symbols-outlined text-[16px] text-[#064E3B]">
                    sports_soccer
                  </span>
                  <span>Box Cricket &amp; Football</span>
                </span>
                <span className="inline-flex items-center gap-1 text-amber-900 bg-[#FEF3C7]/80 border border-amber-300/60 px-3 py-1 rounded-full text-[12px] font-bold">
                  <span
                    className="material-symbols-outlined text-[#D97706] text-[17px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span className="tabular-nums">{turf.rating}</span>
                  <span className="text-[#3d4a43] font-normal tabular-nums">
                    ({turf.reviewCount} reviews)
                  </span>
                </span>
              </div>

              <h1 className="text-[30px] sm:text-[32px] leading-tight text-[#064E3B] tracking-tight font-extrabold">
                {turf.name}
              </h1>
              <p className="text-[16px] text-[#065F46] font-semibold">{turf.subtitle}</p>
            </div>

            {/* Location & Transit Box */}
            <div className="p-3 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/10 flex flex-col gap-2">
              <div className="flex items-start gap-2 text-[#3d4a43] text-[14px]">
                <span className="material-symbols-outlined text-[#064E3B] text-[20px] shrink-0 mt-0.5">
                  location_on
                </span>
                <div className="flex flex-col">
                  <span className="font-bold text-[#141e18]">{turf.location}</span>
                  <span className="text-[11px] text-[#6d7770]">
                    {turf.distanceKm} km from City Center · Floodlit Championship Pitch
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 pt-2 text-[12px] text-[#141e18] border-t border-amber-900/10">
                <span className="flex items-center gap-1 text-[#B45309] font-semibold">
                  <span className="material-symbols-outlined text-[16px]">navigation</span>
                  <span>{turf.driveMins} mins drive</span>
                </span>
                <span className="flex items-center gap-1 text-[#065F46] font-semibold">
                  <span className="material-symbols-outlined text-[16px]">local_parking</span>
                  <span>{turf.parkingNote || 'Free Valet & Bike Stand'}</span>
                </span>
              </div>
            </div>

            {/* Pricing Spotlight */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#FEF3C7]/60 via-[#F4EFEA] to-white border border-amber-200/80 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[11px] text-[#B45309] uppercase tracking-widest font-bold">
                  Slot Price
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[24px] text-[#064E3B] font-extrabold tabular-nums">
                    ₹{turf.pricePerHour.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[12px] text-[#6d7770]">/ 60 mins</span>
                </div>
                <span className="text-[11px] text-[#B45309] font-bold">
                  {turf.discountOffer || '15% OFF for morning matches'}
                </span>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#059669] text-white text-[11px] font-bold shadow-sm">
                  <span>{turf.urgencyTag || '8 Slots Left Today'}</span>
                </div>
                <p className="text-[11px] text-[#6d7770] mt-1">Instant confirmation</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => onProceedToSlots(selectedSlot.full, selectedSlot.price)}
                className="btn-shimmer flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[14px] font-bold shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px] text-[#D4AF37]">
                  calendar_month
                </span>
                <span>Select Slots &amp; Book Now</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('location-section')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-4 py-3 rounded-xl bg-[#F4EFEA] hover:bg-amber-100/60 text-[#064E3B] text-[14px] font-bold flex items-center justify-center gap-1.5 border border-amber-900/10 transition-all whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]">map</span>
                <span>Directions</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[#6d7770] text-[11px] px-1">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[#064E3B] text-[16px]">
                  verified_user
                </span>
                <span>100% Refund on 2hr prior cancellation</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[#D97706] text-[16px]">bolt</span>
                <span>Zero Booking Fee</span>
              </span>
            </div>
          </div>

          {/* Fast Slot Selection Widget */}
          <div className="p-4 rounded-2xl bg-white/80 shadow-md flex flex-col gap-2 backdrop-blur-2xl border border-white/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#064E3B] text-[18px]">
                  schedule
                </span>
                <span className="text-[16px] text-[#064E3B] font-bold">Fast Slot Selection</span>
              </div>
              <span className="text-[11px] text-[#B45309] font-bold uppercase tracking-wider">
                Today, Nov 18
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-1">
              {QUICK_SLOTS.map((slot, idx) => {
                const isSelected = idx === selectedQuickSlotIdx;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => setSelectedQuickSlotIdx(idx)}
                    className={`p-2.5 rounded-xl text-left transition-all duration-200 active:scale-95 ${
                      isSelected
                        ? 'bg-[#059669] text-white shadow-md shadow-emerald-600/25 ring-2 ring-emerald-300'
                        : 'bg-[#F4EFEA] border border-amber-900/10 hover:border-emerald-400'
                    }`}
                  >
                    <span
                      className={`text-[11px] block ${
                        isSelected ? 'text-[#FEF3C7]/90 font-semibold' : 'opacity-70'
                      }`}
                    >
                      {slot.period}
                    </span>
                    <span className="text-[16px] sm:text-[18px] font-bold block tabular-nums">
                      {slot.time}
                    </span>
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        isSelected ? 'text-[#D4AF37]' : 'text-[#064E3B]'
                      }`}
                    >
                      {isSelected ? 'Selected' : `₹${slot.price.toLocaleString('en-IN')}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#3d4a43] pt-2">
              <span>
                Selected:{' '}
                <strong className="text-[#064E3B] tabular-nums">{selectedSlot.full}</strong>
              </span>
              <button
                type="button"
                onClick={() => onProceedToSlots(selectedSlot.full, selectedSlot.price)}
                className="text-[#064E3B] font-bold hover:underline flex items-center gap-0.5"
              >
                <span>View All 18 Slots</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Facilities & Amenities Section */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#B45309] font-extrabold">
              Arena Standard · Grandeur Facilities
            </span>
            <h2 className="text-[24px] text-[#064E3B] font-extrabold">
              Facilities &amp; Amenities
            </h2>
          </div>
          <p className="text-[14px] text-[#3d4a43] max-w-md">
            Every booking includes complimentary player equipment, verified sanitization, and
            high-lumen floodlit play.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {turf.amenities.map((am) => (
            <div
              key={am.label}
              className={`p-4 rounded-2xl bg-white/80 shadow-sm hover:shadow-xl transition-all duration-200 hover:-translate-y-1 flex flex-col items-center text-center group backdrop-blur-2xl ${
                am.highlight
                  ? 'border border-amber-200/60 ring-1 ring-[#D97706]/15'
                  : 'border border-white/80'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2.5 transition-transform duration-200 group-hover:scale-110 border shadow-xs ${
                  am.highlight
                    ? 'bg-[#FEF3C7] text-amber-900 border-amber-300/60'
                    : 'bg-emerald-50 text-[#064E3B] border-emerald-100'
                }`}
              >
                <span className="material-symbols-outlined text-[26px]">{am.icon}</span>
              </div>
              <span className="text-[15px] text-[#064E3B] font-bold leading-tight">
                {am.label}
              </span>
              {am.sublabel && (
                <span className="text-[11px] text-[#B45309] font-semibold mt-0.5">
                  {am.sublabel}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Tabs & Location Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Interactive Tab Switcher */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/85 shadow-sm overflow-x-auto backdrop-blur-2xl border border-white/80">
            {[
              { id: 'about', label: 'About Pitch & Specs' },
              { id: 'pricing', label: 'Pricing & Discounts' },
              { id: 'cancellation', label: 'Cancellation Policy' },
              { id: 'rules', label: 'Turf Rules' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2.5 rounded-xl text-[14px] transition-all whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'font-bold bg-[#064E3B] text-white shadow-md'
                    : 'font-semibold text-[#3d4a43] hover:text-[#064E3B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'about' && (
            <div className="flex flex-col gap-4 p-6 rounded-2xl bg-white/80 shadow-md backdrop-blur-2xl border border-white/80">
              <div className="flex flex-col gap-2">
                <span className="text-[11px] uppercase tracking-widest text-[#B45309] font-extrabold">
                  Technical Specifications
                </span>
                <h3 className="text-[20px] text-[#064E3B] font-bold">
                  Pitch Dimensions &amp; Surface Engineering
                </h3>
                <p className="text-[15px] leading-relaxed text-[#3d4a43]">
                  {turf.name} has been developed to certified 5-a-side and 6-a-side dimensions,
                  engineered using imported {turf.specs.pileHeight} diamond-shaped monofilament
                  synthetic yarn. Backed with high-resilience SBR rubber pellets and silica sand
                  layer, this surface provides optimal foot traction, non-abrasive slide protection,
                  and pristine ball bounce dynamics.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                <div className="p-3 rounded-xl bg-[#F4EFEA]/90 border border-amber-900/10 flex flex-col">
                  <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-semibold">
                    Dimensions
                  </span>
                  <span className="text-[20px] text-[#064E3B] font-extrabold tabular-nums">
                    {turf.specs.dimensions}
                  </span>
                  <span className="text-[11px] text-[#B45309] font-bold">
                    {turf.specs.dimensionsSub}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4EFEA]/90 border border-amber-900/10 flex flex-col">
                  <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-semibold">
                    Pile Height
                  </span>
                  <span className="text-[20px] text-[#064E3B] font-extrabold tabular-nums">
                    {turf.specs.pileHeight}
                  </span>
                  <span className="text-[11px] text-[#B45309] font-bold">
                    {turf.specs.pileHeightSub}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4EFEA]/90 border border-amber-900/10 flex flex-col">
                  <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-semibold">
                    Lighting Lux
                  </span>
                  <span className="text-[20px] text-[#064E3B] font-extrabold tabular-nums">
                    {turf.specs.lightingLux}
                  </span>
                  <span className="text-[11px] text-[#B45309] font-bold">
                    {turf.specs.lightingSub}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4EFEA]/90 border border-amber-900/10 flex flex-col">
                  <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-semibold">
                    Infill Cushion
                  </span>
                  <span className="text-[20px] text-[#064E3B] font-extrabold tabular-nums">
                    {turf.specs.infillCushion}
                  </span>
                  <span className="text-[11px] text-[#B45309] font-bold">
                    {turf.specs.infillSub}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <span className="text-[12px] text-[#064E3B] font-bold uppercase tracking-widest">
                  Supported Sports &amp; Formats
                </span>
                <div className="flex flex-wrap gap-2">
                  {(turf.tags && turf.tags.length > 0
                    ? turf.tags.map((label, i) => ({
                        icon:
                          i % 4 === 0
                            ? 'sports_soccer'
                            : i % 4 === 1
                            ? 'sports_cricket'
                            : i % 4 === 2
                            ? 'fitness_center'
                            : 'corporate_fare',
                        label,
                      }))
                    : [
                        { icon: 'sports_soccer', label: '5-a-Side & 6-a-Side Football' },
                        { icon: 'sports_cricket', label: 'Box Cricket with Net Ceiling' },
                        { icon: 'fitness_center', label: 'Athletic Conditioning & Agility Drills' },
                        { icon: 'corporate_fare', label: 'Corporate Weekend Tournaments' },
                      ]
                  ).map((s) => (
                    <span
                      key={s.label}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4EFEA] text-[#064E3B] border border-amber-900/10 text-[12px] font-semibold"
                    >
                      <span className="material-symbols-outlined text-[16px] text-[#065F46]">
                        {s.icon}
                      </span>
                      <span>{s.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="flex flex-col gap-4 p-6 rounded-2xl bg-white/80 shadow-md backdrop-blur-2xl border border-white/80">
              <h3 className="text-[20px] text-[#064E3B] font-bold">Standard Pricing Tier Matrix</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-amber-900/10">
                      <th className="py-2.5 px-3 text-[12px] text-[#064E3B] font-bold">
                        Time Window
                      </th>
                      <th className="py-2.5 px-3 text-[12px] text-[#064E3B] font-bold">
                        Weekday (Mon - Thu)
                      </th>
                      <th className="py-2.5 px-3 text-[12px] text-[#064E3B] font-bold">
                        Weekend (Fri - Sun)
                      </th>
                      <th className="py-2.5 px-3 text-[12px] text-[#064E3B] font-bold">Lighting</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-900/5 tabular-nums">
                    <tr className="hover:bg-[#F4EFEA]/60">
                      <td className="py-3 px-3 font-semibold text-[#141e18]">
                        Morning (06:00 AM – 11:00 AM)
                      </td>
                      <td className="py-3 px-3 text-[#064E3B] font-bold">₹1,000 / hr</td>
                      <td className="py-3 px-3 text-[#064E3B] font-bold">₹1,200 / hr</td>
                      <td className="py-3 px-3 text-[#6d7770]">Natural Daylight</td>
                    </tr>
                    <tr className="hover:bg-[#F4EFEA]/60">
                      <td className="py-3 px-3 font-semibold text-[#141e18]">
                        Afternoon (11:00 AM – 04:00 PM)
                      </td>
                      <td className="py-3 px-3 text-[#064E3B] font-bold">
                        ₹900 / hr{' '}
                        <span className="text-[11px] text-amber-900 bg-[#FEF3C7] px-1.5 py-0.5 rounded font-bold">
                          Happy Hours
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#064E3B] font-bold">₹1,100 / hr</td>
                      <td className="py-3 px-3 text-[#6d7770]">Natural Daylight</td>
                    </tr>
                    <tr className="hover:bg-[#F4EFEA]/60">
                      <td className="py-3 px-3 font-semibold text-[#141e18]">
                        Prime Floodlight (06:00 PM – 12:00 AM)
                      </td>
                      <td className="py-3 px-3 text-[#064E3B] font-bold">
                        ₹{turf.pricePerHour.toLocaleString('en-IN')} / hr
                      </td>
                      <td className="py-3 px-3 text-[#064E3B] font-bold">
                        ₹{turf.peakPricePerHour.toLocaleString('en-IN')} / hr
                      </td>
                      <td className="py-3 px-3 text-[#B45309] font-bold">High-Lux LED included</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-r from-[#FEF3C7] via-[#F4EFEA] to-white border border-amber-300/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#D97706] text-[28px]">
                    local_activity
                  </span>
                  <div>
                    <span className="text-[16px] text-[#064E3B] font-extrabold block">
                      Use Code: GREEN15
                    </span>
                    <span className="text-[13px] text-[#3d4a43]">
                      Get 15% instant reduction on slots between 6 AM and 10 AM
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="btn-shimmer px-4 py-2 rounded-xl bg-[#064E3B] text-white shadow-sm text-[12px] font-bold hover:bg-[#065F46] transition-all whitespace-nowrap shrink-0"
                >
                  {copiedPromo ? 'Copied! ✓' : 'Copy Code'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'cancellation' && (
            <div className="flex flex-col gap-4 p-6 rounded-2xl bg-white/80 shadow-md backdrop-blur-2xl border border-white/80">
              <h3 className="text-[20px] text-[#064E3B] font-bold">
                Easy Cancellation &amp; Rescheduling Rules
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-[#F4EFEA]/90 border border-amber-900/10 flex flex-col gap-1">
                  <span className="w-8 h-8 rounded-full bg-[#064E3B] flex items-center justify-center text-white font-bold">
                    1
                  </span>
                  <span className="text-[15px] text-[#064E3B] font-bold mt-1">
                    &gt; 2 Hours Before
                  </span>
                  <span className="text-[20px] text-[#064E3B] font-extrabold">100% Refund</span>
                  <span className="text-[13px] text-[#3d4a43]">
                    Direct credit to your original payment method or wallet instantly.
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#F4EFEA]/90 border border-amber-900/10 flex flex-col gap-1">
                  <span className="w-8 h-8 rounded-full bg-[#FEF3C7] flex items-center justify-center text-amber-900 font-bold border border-amber-300">
                    2
                  </span>
                  <span className="text-[15px] text-[#064E3B] font-bold mt-1">
                    1 - 2 Hours Before
                  </span>
                  <span className="text-[20px] text-[#D97706] font-extrabold">
                    50% Wallet Credit
                  </span>
                  <span className="text-[13px] text-[#3d4a43]">
                    Reschedule token valid for 30 days at {turf.name}.
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#F4EFEA]/90 border border-amber-900/10 flex flex-col gap-1">
                  <span className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-800 font-bold">
                    3
                  </span>
                  <span className="text-[15px] text-[#064E3B] font-bold mt-1">
                    &lt; 1 Hour Before
                  </span>
                  <span className="text-[20px] text-[#ba1a1a] font-extrabold">No Refund</span>
                  <span className="text-[13px] text-[#3d4a43]">
                    Slot cannot be released on short notice to waiting athletes.
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-950 border border-emerald-200 text-[13px] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#064E3B] text-[20px]">rainy</span>
                <span>
                  <strong>Weather Guarantee:</strong> In case of torrential unplayable rains, full
                  rescheduling is granted without penalty.
                </span>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="flex flex-col gap-4 p-6 rounded-2xl bg-white/80 shadow-md backdrop-blur-2xl border border-white/80">
              <h3 className="text-[20px] text-[#064E3B] font-bold">
                Arena Conduct &amp; Footwear Guidelines
              </h3>
              <ul className="flex flex-col gap-2.5 text-[14px] text-[#141e18]">
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#064E3B] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>
                    <strong>Allowed Footwear:</strong> Turf shoes with flat rubber studs (TF),
                    indoor court sneakers, or running shoes.
                  </span>
                </li>
                <li className="flex items-start gap-2 text-[#ba1a1a]">
                  <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">
                    cancel
                  </span>
                  <span>
                    <strong>Strictly Prohibited:</strong> Metal cleats and hard-ground long molded
                    studs (FG) to prevent turf fiber damage.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#064E3B] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>
                    Please arrive 10 minutes prior to warm up in the designated dugout section.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#064E3B] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>
                    Food, chewing gum, and glass containers are strictly prohibited on the turf
                    grass playing surface.
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Location & Manager Contact (4 cols) */}
        <div id="location-section" className="lg:col-span-4 flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-white/80 shadow-md flex flex-col gap-3 backdrop-blur-2xl border border-white/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#064E3B] text-[20px]">
                  explore_nearby
                </span>
                <h3 className="text-[16px] text-[#064E3B] font-bold">Location &amp; Map</h3>
              </div>
              <span className="text-[11px] text-[#B45309] font-bold uppercase tracking-wider">
                {turf.city} Zone
              </span>
            </div>

            <div
              className="w-full h-52 bg-cover bg-center rounded-xl relative shadow-inner overflow-hidden group border border-amber-900/10"
              style={{ backgroundImage: `url('${ARENA_LOCATION_MAP_URL}')` }}
            >
              <div className="absolute inset-0 bg-[#022c22]/15 flex items-center justify-center">
                <div className="relative flex flex-col items-center">
                  <span
                    className="material-symbols-outlined text-[#064E3B] text-[42px] drop-shadow-xl z-10"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    location_on
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-white/95 text-[#064E3B] text-[11px] font-extrabold shadow-md border border-amber-300 z-10">
                    {turf.name}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-0.5 text-[14px]">
              <p className="font-bold text-[#064E3B]">{turf.location}</p>
              <p className="text-[11px] text-[#6d7770]">
                {turf.distanceKm} km from center · Valet parking onsite
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] bg-[#F4EFEA] p-2.5 rounded-xl border border-amber-900/10">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[#B45309] text-[16px]">
                  directions_car
                </span>
                <span className="font-medium text-[#141e18]">{turf.driveMins} min drive</span>
              </div>
              <div className="h-4 w-px bg-amber-900/15" />
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[#B45309] text-[16px]">
                  two_wheeler
                </span>
                <span className="font-medium text-[#141e18]">6 min from Hub</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onShowToast(`GPS directions ready for ${turf.name} (${turf.location})`, 'directions')
              }
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#F4EFEA] hover:bg-[#064E3B] hover:text-white text-[#064E3B] text-[12px] font-bold border border-amber-900/10 shadow-sm transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">directions</span>
              <span>Get Turn-by-Turn GPS Directions</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-white/80 shadow-md flex items-center justify-between backdrop-blur-2xl border border-white/80">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[#064E3B] flex items-center justify-center text-[#D4AF37] font-extrabold shadow-sm">
                {turf.manager.initials}
              </div>
              <div className="flex flex-col">
                <span className="text-[14px] text-[#064E3B] font-bold leading-tight">
                  {turf.manager.name}
                </span>
                <span className="text-[11px] text-[#B45309] font-semibold">
                  {turf.manager.responseTime}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Call arena manager"
                onClick={() => onShowToast(`Calling ${turf.manager.name}...`, 'call')}
                className="p-2 rounded-xl bg-[#F4EFEA] hover:bg-[#064E3B] hover:text-white text-[#064E3B] transition-all border border-amber-900/10"
              >
                <span className="material-symbols-outlined text-[20px]">call</span>
              </button>
              <button
                type="button"
                aria-label="Message arena manager"
                onClick={() =>
                  onShowToast(`Quick chat opened with ${turf.manager.name}`, 'chat')
                }
                className="p-2 rounded-xl bg-[#F4EFEA] hover:bg-[#064E3B] hover:text-white text-[#064E3B] transition-all border border-amber-900/10"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Floating Glass Booking Dock */}
      <aside aria-label="Quick Booking Summary" className="sticky bottom-20 lg:bottom-4 z-30 w-full">
        <div className="w-full max-w-5xl mx-auto p-3 sm:px-6 sm:py-4 rounded-2xl bg-white/95 backdrop-blur-2xl shadow-[0_20px_48px_-8px_rgba(6,78,59,0.22)] flex flex-wrap items-center justify-between gap-4 border border-white/95 ring-1 ring-[#D97706]/25">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#064E3B] text-[#D4AF37] flex items-center justify-center shrink-0 shadow-md">
              <span className="material-symbols-outlined text-[26px]">sports_soccer</span>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-extrabold text-[#064E3B] truncate">
                  {turf.name}
                </span>
                <span className="text-[11px] bg-[#FEF3C7] text-amber-950 border border-amber-300 font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                  5v5 Turf
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#3d4a43]">
                <span>Today (Nov 18)</span>
                <span>•</span>
                <span className="font-bold text-[#064E3B] tabular-nums">{selectedSlot.full}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4 w-full sm:w-auto min-w-0">
            <div className="flex flex-col text-left sm:text-right shrink-0">
              <span className="text-[9.5px] sm:text-[11px] text-[#B45309] uppercase tracking-widest font-bold">
                Total Payable
              </span>
              <div className="flex items-baseline gap-1 sm:justify-end">
                <span className="text-[19px] sm:text-[24px] text-[#064E3B] font-extrabold tabular-nums">
                  ₹{selectedSlot.price.toLocaleString('en-IN')}
                </span>
                <span className="text-[9.5px] sm:text-[11px] text-[#6d7770] whitespace-nowrap">incl. tax</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onProceedToSlots(selectedSlot.full, selectedSlot.price)}
              className="btn-shimmer flex items-center justify-center gap-1 sm:gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[12px] sm:text-[14px] font-bold shadow-lg shadow-emerald-600/35 active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <span>Proceed to Slots</span>
              <span className="material-symbols-outlined text-[16px] sm:text-[20px] text-[#D4AF37]">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
