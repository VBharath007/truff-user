'use client';

import React, { useEffect, useState } from 'react';
import { Booking, BookingStatus } from '../types/turf';
import { PROXIMITY_MAP_URL } from '../data/mockData';
import { TurfImage } from '../components/TurfImage';

interface MyBookingsViewProps {
  bookings: Booking[];
  selectedCity: string;
  onOpenQrModal: (booking: Booking) => void;
  onOpenPolicyModal: () => void;
  onRequestCancelBooking: (booking: Booking) => void;
  onBookAgain: (turfId: string) => void;
  onExploreTurfs: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  bookings,
  selectedCity,
  onOpenQrModal,
  onOpenPolicyModal,
  onRequestCancelBooking,
  onBookAgain,
  onExploreTurfs,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<BookingStatus>('upcoming');
  const [countdownSeconds, setCountdownSeconds] = useState(2 * 86400 + 4 * 3600 + 12 * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const upcomingBookings = bookings.filter((b) => b.status === 'upcoming');
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  const visibleBookings =
    activeTab === 'upcoming'
      ? upcomingBookings
      : activeTab === 'completed'
        ? completedBookings
        : cancelledBookings;

  const nextUpcoming = upcomingBookings[0] || null;

  const days = Math.floor(countdownSeconds / 86400);
  const hours = Math.floor((countdownSeconds % 86400) / 3600);
  const mins = Math.floor((countdownSeconds % 3600) / 60);

  const cityDisplay = selectedCity === 'All Regions' ? 'Bengaluru Central' : selectedCity;

  return (
    <div className="flex flex-col w-full fade-in-up">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT / MAIN CONTENT COLUMN (8 Cols) */}
        <section className="xl:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Top Header & Breadcrumb Segment */}
          <header className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#064E3B] text-[11px] font-bold uppercase tracking-wider shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#065F46] animate-pulse" />
                MATCH SCHEDULE • {cityDisplay}
              </span>
              <span className="text-[11px] text-[#bfc9c3] font-bold">•</span>
              <span className="text-[11px] text-[#D97706] font-semibold">Club Patron Access</span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
              <div>
                <h1 className="text-[28px] sm:text-[32px] leading-tight font-bold text-[#064E3B] tracking-tight">
                  My Bookings
                </h1>
                <p className="text-[14px] text-[#3d4a43] max-w-xl mt-0.5">
                  Manage your upcoming pitch reservations, match passes, and digital venue
                  credentials.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#D97706] text-[20px]">
                  verified_user
                </span>
                <span className="text-[12px] text-[#13231B] font-semibold">
                  Priority Fast-Track Enabled
                </span>
              </div>
            </div>

            {/* Interactive Status Filter Tabs */}
            <nav
              aria-label="Booking Filter Tabs"
              className="flex flex-wrap items-center gap-1.5 p-1.5 mt-3 bg-[#F4EFEA]/90 backdrop-blur-xl rounded-2xl w-fit shadow-sm border border-amber-900/10"
            >
              {(
                [
                  { id: 'upcoming', label: 'Upcoming', count: upcomingBookings.length },
                  { id: 'completed', label: 'Completed', count: completedBookings.length },
                  { id: 'cancelled', label: 'Cancelled', count: cancelledBookings.length },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-xl text-[12px] transition-all duration-300 flex items-center gap-2 whitespace-nowrap ${
                      isActive
                        ? 'font-bold bg-[#064E3B] text-white shadow-md shadow-emerald-950/20'
                        : 'font-semibold text-[#3d4a43] hover:text-[#064E3B] hover:bg-white/60'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                        isActive
                          ? 'bg-[#065F46] text-white'
                          : 'bg-[#eae7e2] text-[#3d4a43]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </header>

          {/* Booking Cards List */}
          <div className="flex flex-col gap-5">
            {visibleBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-10 rounded-2xl bg-white/80 backdrop-blur-xl border border-amber-900/10 shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#064E3B] flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[28px]">event_available</span>
                </div>
                <h3 className="text-[18px] font-bold text-[#064E3B]">
                  No {activeTab} bookings found
                </h3>
                <p className="text-[13px] text-[#3d4a43] max-w-sm mt-1 mb-4">
                  Ready for kick-off? Browse verified floodlit pitches and reserve an instant slot.
                </p>
                <button
                  type="button"
                  onClick={onExploreTurfs}
                  className="btn-shimmer px-5 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-white text-[13px] font-bold shadow-md transition-all"
                >
                  Explore Turfs
                </button>
              </div>
            ) : (
              visibleBookings.map((booking) => {
                if (booking.status === 'upcoming') {
                  return (
                    <article
                      key={booking.id}
                      className="group relative flex flex-col md:flex-row bg-[#F4EFEA]/80 hover:bg-white/95 backdrop-blur-2xl rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-amber-900/10"
                    >
                      <div className="absolute -right-20 -top-20 w-52 h-52 bg-[#064E3B]/5 rounded-full blur-2xl pointer-events-none" />

                      {/* Venue Visual Preview */}
                      <div className="relative w-full md:w-72 h-56 md:h-auto shrink-0 overflow-hidden bg-[#064E3B]">
                        <TurfImage
                          src={booking.image}
                          alt={booking.turfName}
                          fallbackTitle={booking.turfName}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#064E3B]/90 via-[#064E3B]/30 to-transparent" />
                        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-bold text-[#064E3B] shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-ping" />
                            {booking.badgeText}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#064E3B]/80 backdrop-blur-md text-[11px] text-white font-semibold">
                            {booking.sportLabel}
                          </span>
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                          <div className="flex items-center gap-1 text-[#FEF3C7]">
                            <span className="material-symbols-outlined text-[16px]">stars</span>
                            <span className="text-[11px] font-bold tracking-wider">
                              {booking.pitchType}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#D1FAE5] font-semibold">
                            {booking.courtName}
                          </span>
                        </div>
                      </div>

                      {/* Card Content Body */}
                      <div className="flex flex-col justify-between p-5 sm:p-6 flex-1 gap-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-col">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#064E3B] text-[11px] font-bold shadow-xs">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#065F46] opacity-75" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#064E3B]" />
                                </span>
                                Confirmed
                              </span>
                              <span className="text-[11px] text-[#3d4a43] font-mono font-bold">
                                #{booking.id}
                              </span>
                              <span className="text-[#bfc9c3] text-[10px]">•</span>
                              <span className="text-[11px] text-[#D97706] font-semibold">
                                {booking.paymentMethod}
                              </span>
                            </div>
                            <h2 className="text-[20px] font-bold text-[#064E3B] tracking-tight">
                              {booking.turfName}
                            </h2>
                            <p className="text-[13px] text-[#3d4a43] flex items-center gap-1 mt-0.5">
                              <span className="material-symbols-outlined text-[16px] text-[#6d7770]">
                                location_on
                              </span>
                              {booking.location}
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="text-[11px] text-[#6d7770] uppercase tracking-wider font-bold block">
                              Total Paid
                            </span>
                            <span className="text-[24px] leading-tight text-[#064E3B] font-extrabold tabular-nums">
                              ₹{booking.totalPaid.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        {/* Schedule Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-[#FAF8F5]/85 rounded-xl border border-amber-900/5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg bg-[#064E3B]/10 text-[#064E3B] flex items-center justify-center shrink-0">
                              <span className="material-symbols-outlined text-[20px]">
                                calendar_today
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] text-[#6d7770] font-semibold block">
                                Match Date
                              </span>
                              <span className="text-[14px] text-[#13231B] font-bold">
                                {booking.dateLabel}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg bg-[#D97706]/10 text-[#D97706] flex items-center justify-center shrink-0">
                              <span className="material-symbols-outlined text-[20px]">
                                schedule
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] text-[#6d7770] font-semibold block">
                                Reserved Slot
                              </span>
                              <span className="text-[14px] text-[#064E3B] font-extrabold tabular-nums">
                                {booking.timeSlot}
                              </span>
                            </div>
                          </div>
                        </div>

                        {booking.addons.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {booking.addons.map((addon) => (
                              <span
                                key={addon}
                                className="px-2.5 py-0.5 rounded-md bg-white/80 text-[#064E3B] text-[11px] font-semibold border border-amber-900/10"
                              >
                                + {addon}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Bottom Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenQrModal(booking)}
                              className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-white text-[13px] font-bold shadow-md shadow-emerald-950/20 active:scale-95 transition-all whitespace-nowrap"
                            >
                              <span className="material-symbols-outlined text-[18px] text-[#D4AF37]">
                                qr_code_2
                              </span>
                              <span>View QR Pass</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onShowToast(
                                  `Opening turn-by-turn directions to ${booking.turfName}`,
                                  'near_me'
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F4EFEA] text-[#064E3B] text-[13px] font-semibold shadow-xs transition-colors border border-amber-900/10 whitespace-nowrap"
                            >
                              <span className="material-symbols-outlined text-[18px] text-[#D97706]">
                                near_me
                              </span>
                              <span>Directions</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-4 text-[#3d4a43] text-[12px]">
                            <button
                              type="button"
                              onClick={onOpenPolicyModal}
                              className="hover:text-[#064E3B] underline underline-offset-4 decoration-amber-900/20 hover:decoration-[#064E3B] transition-colors font-semibold whitespace-nowrap"
                            >
                              Cancellation Policy
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestCancelBooking(booking)}
                              className="text-[#ba1a1a]/85 hover:text-[#ba1a1a] transition-colors flex items-center gap-1 font-semibold whitespace-nowrap"
                            >
                              <span className="material-symbols-outlined text-[15px]">cancel</span>
                              <span>Cancel Booking</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (booking.status === 'completed') {
                  return (
                    <article
                      key={booking.id}
                      className="group relative flex flex-col md:flex-row bg-[#F4EFEA]/65 hover:bg-white/90 backdrop-blur-2xl rounded-2xl overflow-hidden shadow-sm transition-all duration-300 border border-amber-900/10"
                    >
                      <div className="relative w-full md:w-72 h-48 md:h-auto shrink-0 overflow-hidden bg-[#eae7e2] grayscale opacity-85 group-hover:grayscale-0 group-hover:opacity-100 transition-all">
                        <TurfImage
                          src={booking.image}
                          alt={booking.turfName}
                          fallbackTitle={booking.turfName}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#30312f]/85 text-white text-[11px] font-semibold">
                            Completed
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between p-5 sm:p-6 flex-1 gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] text-[#3d4a43] font-mono font-bold">
                              #{booking.id} • Completed Match
                            </span>
                            <h2 className="text-[20px] font-bold text-[#141e18] mt-0.5">
                              {booking.turfName}
                            </h2>
                            <p className="text-[13px] text-[#3d4a43]">
                              {booking.dateLabel} • {booking.timeSlot}
                            </p>
                          </div>
                          <span className="text-[22px] text-[#3d4a43] font-bold tabular-nums">
                            ₹{booking.totalPaid.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onBookAgain(booking.turfId)}
                            className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-[12px] font-bold hover:bg-[#065F46] transition-colors"
                          >
                            Book Again
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onShowToast(`Invoice #${booking.id}-INV.pdf downloaded`, 'receipt_long')
                            }
                            className="px-4 py-2 rounded-xl bg-white text-[#3d4a43] text-[12px] font-semibold hover:text-[#064E3B] transition-colors shadow-xs border border-amber-900/10"
                          >
                            Download Invoice
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={booking.id}
                    className="group relative flex flex-col md:flex-row bg-[#F4EFEA]/45 hover:bg-white/75 backdrop-blur-2xl rounded-2xl overflow-hidden shadow-sm transition-all duration-300 border border-amber-900/10"
                  >
                    <div className="relative w-full md:w-72 h-48 md:h-auto shrink-0 overflow-hidden bg-[#eae7e2] opacity-75">
                      <TurfImage
                        src={booking.image}
                        alt={booking.turfName}
                        fallbackTitle={booking.turfName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#ba1a1a] text-white text-[11px] font-semibold">
                          Cancelled • Refunded
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col justify-between p-5 sm:p-6 flex-1 gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] text-[#ba1a1a] font-mono font-bold">
                            #{booking.id} • Cancelled by User
                          </span>
                          <h2 className="text-[20px] font-bold text-[#141e18] mt-0.5">
                            {booking.turfName}
                          </h2>
                          <p className="text-[13px] text-[#3d4a43]">
                            {booking.dateLabel} • {booking.timeSlot}
                          </p>
                          <p className="text-[12px] text-[#065F46] font-semibold mt-1">
                            {booking.refundNote ||
                              `Refund of ₹${booking.totalPaid.toLocaleString('en-IN')} credited to original payment source.`}
                          </p>
                        </div>
                        <span className="text-[22px] text-[#3d4a43]/70 line-through font-bold tabular-nums">
                          ₹{booking.totalPaid.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onBookAgain(booking.turfId)}
                          className="px-4 py-2 rounded-xl bg-white text-[#064E3B] text-[12px] font-bold hover:bg-[#F4EFEA] transition-colors shadow-xs border border-amber-900/10"
                        >
                          Rebook Venue
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT UTILITY & ENGAGEMENT COLUMN (4 Cols) */}
        <aside className="xl:col-span-4 flex flex-col gap-5 min-w-0">
          {/* Live Next Match Countdown Card */}
          <section
            aria-label="Next Match Countdown"
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#064E3B] via-[#064333] to-[#042e23] text-white p-6 shadow-xl shadow-emerald-950/25"
          >
            <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-[#D97706]/20 blur-3xl pointer-events-none animate-floodlight" />
            <div className="absolute -left-12 -bottom-12 w-40 h-40 rounded-full bg-[#065F46]/30 blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[#D1FAE5] text-[11px] font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-ping" />
                  Next Match
                </span>
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#065F46]/50 backdrop-blur-md text-[11px] text-[#FEF3C7] font-bold tabular-nums">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  <span>
                    {nextUpcoming ? `Starts in ${days}d ${hours}h ${mins}m` : 'No active slot'}
                  </span>
                </div>
              </div>

              {nextUpcoming ? (
                <>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-[22px] font-extrabold text-white tracking-tight leading-tight">
                      {nextUpcoming.turfName}
                    </h2>
                    <p className="text-[13px] text-[#D1FAE5]/90 flex items-center gap-1.5 pt-0.5">
                      <span className="material-symbols-outlined text-[18px] text-[#D4AF37]">
                        event_available
                      </span>
                      {nextUpcoming.dateLabel} • {nextUpcoming.timeSlot}
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-white/10 backdrop-blur-md">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#F59E0B] animate-subtle-float">
                        wb_twilight
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-white/70 uppercase font-bold">
                          Pitch Forecast
                        </span>
                        <span className="text-[12px] text-white font-bold">
                          Clear Evening • 24°C
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-white/70 uppercase font-bold block">
                        Surface
                      </span>
                      <span className="text-[12px] text-[#D1FAE5] font-bold inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" /> Dry / Crisp
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenQrModal(nextUpcoming)}
                    className="btn-shimmer w-full py-3.5 px-4 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-[14px] font-extrabold shadow-lg shadow-amber-950/25 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[20px]">qr_code_scanner</span>
                    <span>Open Entry QR Pass</span>
                  </button>
                </>
              ) : (
                <div className="py-2 flex flex-col gap-3">
                  <p className="text-[13px] text-[#D1FAE5]/90">
                    Your upcoming schedule is clear. Reserve a prime evening pitch to activate your
                    live match pass.
                  </p>
                  <button
                    type="button"
                    onClick={onExploreTurfs}
                    className="btn-shimmer w-full py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-[13px] font-extrabold transition-all"
                  >
                    Book Next Match
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Season Performance Card */}
          <section
            aria-label="Season Player Stats"
            className="flex flex-col gap-4 p-5 sm:p-6 rounded-2xl bg-[#F4EFEA]/85 backdrop-blur-2xl shadow-sm hover:shadow-md transition-shadow border border-amber-900/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[11px] text-[#D97706] uppercase tracking-widest font-extrabold">
                  Player Metrics
                </span>
                <h2 className="text-[20px] text-[#064E3B] font-bold">Season Performance</h2>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#064E3B]/10 text-[#064E3B] font-bold">
                2024
              </span>
            </div>

            <div className="flex items-center gap-4 p-3 bg-white/75 rounded-xl">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#eae7e2]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <path
                    className="text-[#064E3B]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="78, 100"
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[13px] font-black text-[#064E3B] tabular-nums">78%</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[13px] font-bold text-[#141e18]">Club Activity Index</span>
                <span className="text-[12px] text-[#3d4a43] leading-snug">
                  Top 15% active sports players in {cityDisplay} league.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/55 hover:bg-white transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#064E3B]/10 text-[#064E3B] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">sports_soccer</span>
                  </div>
                  <span className="text-[12px] text-[#141e18] font-semibold">Matches Played</span>
                </div>
                <span className="text-[17px] font-extrabold text-[#064E3B] tabular-nums">
                  {15 + bookings.filter((b) => b.status !== 'cancelled').length}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/55 hover:bg-white transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#D97706]/10 text-[#D97706] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">pace</span>
                  </div>
                  <span className="text-[12px] text-[#141e18] font-semibold">
                    Total Hours on Pitch
                  </span>
                </div>
                <span className="text-[17px] font-extrabold text-[#064E3B] tabular-nums">
                  24.5 hrs
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/55 hover:bg-white transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">emoji_events</span>
                  </div>
                  <span className="text-[12px] text-[#141e18] font-semibold">
                    Favorite Discipline
                  </span>
                </div>
                <span className="text-[12px] font-bold text-[#064E3B]">5v5 Football</span>
              </div>
            </div>
          </section>

          {/* Interactive Arena Location Mini-Radar Card */}
          <section
            aria-label="Arena Radar Location"
            className="relative overflow-hidden rounded-2xl bg-[#F4EFEA]/85 backdrop-blur-2xl p-5 sm:p-6 shadow-sm flex flex-col gap-3 border border-amber-900/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D97706] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D97706]" />
                </span>
                <span className="text-[11px] text-[#064E3B] font-extrabold uppercase tracking-wider">
                  Live Venue Proximity
                </span>
              </div>
              <span className="text-[11px] text-[#3d4a43] font-semibold">2.4 km away</span>
            </div>

            <div className="relative w-full h-44 rounded-xl overflow-hidden shadow-inner bg-stone-200">
              <TurfImage
                src={PROXIMITY_MAP_URL}
                alt="Top down satellite street map of venue"
                fallbackTitle="Venue Radar Map"
                className="w-full h-full object-cover filter contrast-105 opacity-90"
              />
              <div className="absolute inset-0 bg-[#064E3B]/15 mix-blend-multiply" />

              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                <div className="relative w-12 h-12 rounded-full bg-[#064E3B]/20 flex items-center justify-center">
                  <div className="radar-ring absolute inset-0 rounded-full border border-[#065F46]/60" />
                  <div className="w-5 h-5 rounded-full bg-[#064E3B] text-white shadow-lg flex items-center justify-center ring-2 ring-[#D4AF37]">
                    <span className="material-symbols-outlined text-[12px]">sports_soccer</span>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-2 left-2 right-2 p-2 rounded-lg bg-white/95 backdrop-blur-md shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="material-symbols-outlined text-[#064E3B] text-[16px]">
                    navigation
                  </span>
                  <span className="text-[11px] text-[#141e18] font-bold truncate">
                    {nextUpcoming ? nextUpcoming.turfName.split('•')[0].trim() : 'Greenfield Arena'} •
                    8 mins drive
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onShowToast('Opening route navigation to Greenfield Arena', 'near_me')
                  }
                  className="text-[11px] text-[#D97706] font-extrabold hover:underline shrink-0 ml-2"
                >
                  Navigate
                </button>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
