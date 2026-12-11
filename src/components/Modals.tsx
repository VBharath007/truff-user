'use client';

import React, { useState } from 'react';
import { Booking, Club } from '../types/turf';
import { USER_AVATAR_URL } from '../data/mockData';
import { TurfImage } from './TurfImage';

interface QrModalProps {
  booking: Booking | null;
  onClose: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const QrPassModal: React.FC<QrModalProps> = ({ booking, onClose, onShowToast }) => {
  if (!booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Digital Match Pass"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Heritage Emerald Bar */}
        <div className="bg-gradient-to-r from-[#064E3B] to-[#043e2f] p-6 text-white relative">
          <button
            type="button"
            aria-label="Close QR pass"
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-full bg-[#D97706] text-white text-[11px] font-extrabold">
              MATCH PASS
            </span>
            <span className="text-[#D1FAE5] text-[11px] font-semibold tracking-wider">
              Fast-Track Turnstile Ready
            </span>
          </div>
          <h3 className="text-[20px] font-bold text-white tracking-tight">{booking.turfName}</h3>
          <p className="text-[12px] text-[#FEF3C7] mt-0.5">{booking.pitchType}</p>
        </div>

        {/* Ticket Core */}
        <div className="p-6 flex flex-col items-center text-center gap-4 bg-[#FAF8F5] relative">
          <div className="relative p-4 rounded-2xl bg-white shadow-md flex flex-col items-center justify-center overflow-hidden">
            <div className="animate-laser-scan absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D97706] to-transparent opacity-80" />
            <svg className="w-48 h-48" fill="currentColor" viewBox="0 0 100 100" aria-hidden="true">
              <rect fill="#064E3B" height="24" rx="2" width="24" x="10" y="10" />
              <rect fill="#FFFFFF" height="16" rx="1" width="16" x="14" y="14" />
              <rect fill="#064E3B" height="8" rx="1" width="8" x="18" y="18" />
              <rect fill="#064E3B" height="24" rx="2" width="24" x="66" y="10" />
              <rect fill="#FFFFFF" height="16" rx="1" width="16" x="70" y="14" />
              <rect fill="#064E3B" height="8" rx="1" width="8" x="74" y="18" />
              <rect fill="#064E3B" height="24" rx="2" width="24" x="10" y="66" />
              <rect fill="#FFFFFF" height="16" rx="1" width="16" x="14" y="70" />
              <rect fill="#064E3B" height="8" rx="1" width="8" x="18" y="74" />
              <rect fill="#064E3B" height="6" width="6" x="40" y="10" />
              <rect fill="#D97706" height="6" width="6" x="52" y="10" />
              <rect fill="#064E3B" height="8" width="8" x="44" y="20" />
              <rect fill="#064E3B" height="6" width="6" x="40" y="32" />
              <rect fill="#064E3B" height="6" width="6" x="50" y="32" />
              <rect fill="#064E3B" height="8" width="8" x="10" y="44" />
              <rect fill="#D97706" height="6" width="6" x="22" y="44" />
              <rect fill="#064E3B" height="6" width="6" x="32" y="44" />
              <rect fill="#064E3B" height="12" width="12" x="44" y="44" />
              <rect fill="#064E3B" height="8" width="8" x="62" y="44" />
              <rect fill="#D97706" height="6" width="6" x="74" y="44" />
              <rect fill="#064E3B" height="6" width="6" x="84" y="44" />
              <rect fill="#064E3B" height="8" width="8" x="40" y="60" />
              <rect fill="#064E3B" height="6" width="6" x="54" y="60" />
              <rect fill="#064E3B" height="6" width="6" x="66" y="60" />
              <rect fill="#064E3B" height="6" width="14" x="76" y="60" />
              <rect fill="#064E3B" height="14" width="6" x="40" y="74" />
              <rect fill="#D97706" height="6" width="10" x="52" y="74" />
              <rect fill="#064E3B" height="8" width="8" x="68" y="74" />
              <rect fill="#064E3B" height="16" width="10" x="80" y="74" />
            </svg>
          </div>

          <div className="flex flex-col gap-1 w-full text-center">
            <span className="text-[11px] uppercase tracking-widest text-[#6d7770] font-bold">
              Digital Token ID
            </span>
            <span className="text-[14px] font-mono font-bold text-[#064E3B] tracking-wider">
              {booking.id}-X942-PRO
            </span>
            <div className="flex items-center justify-center gap-2 mt-1 text-[#141e18] text-[12px] font-bold">
              <span>{booking.dateLabel}</span>
              <span>•</span>
              <span className="text-[#D97706] tabular-nums">{booking.timeSlot}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#D1FAE5] text-[#064E3B] text-[11px] font-semibold flex items-center gap-1.5 w-full justify-center">
            <span className="material-symbols-outlined text-[16px]">sensors</span>
            <span>Point this pass directly at pitch gate barcode scanner</span>
          </div>

          <div className="grid grid-cols-2 gap-2 w-full pt-1">
            <button
              type="button"
              onClick={() => {
                onShowToast('Entry Pass saved to offline Wallet', 'wallet');
                onClose();
              }}
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-[#F4EFEA] text-[#064E3B] text-[12px] font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Save to Wallet</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  `Turf Arena Pass #${booking.id} · ${booking.turfName} · ${booking.dateLabel} (${booking.timeSlot})`
                );
                onShowToast('Invite link & match ticket copied to clipboard', 'content_copy');
              }}
              className="py-2.5 px-3 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-white text-[12px] font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Share with Team</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cancellation Policy"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl flex flex-col gap-4 fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#064E3B] text-[24px]">verified</span>
            <h3 className="text-[20px] text-[#064E3B] font-bold">Turf Arena Guarantee</h3>
          </div>
          <button
            type="button"
            aria-label="Close Policy"
            onClick={onClose}
            className="text-[#6d7770] hover:text-[#141e18] p-1"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5 text-[14px] text-[#3d4a43]">
          <div className="p-3 rounded-xl bg-[#ECFDF5] flex items-start gap-2">
            <span className="material-symbols-outlined text-[#064E3B] text-[20px] mt-0.5">
              check_circle
            </span>
            <div>
              <span className="text-[12px] font-bold text-[#064E3B] block">100% Full Refund</span>
              <span>
                Cancellations made 12+ hours prior to kick-off receive an instant 100% refund to
                original card/UPI source.
              </span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#FAF8F5] flex items-start gap-2">
            <span className="material-symbols-outlined text-[#D97706] text-[20px] mt-0.5">
              schedule
            </span>
            <div>
              <span className="text-[12px] font-bold text-[#141e18] block">
                50% Credit (4 - 12 hours)
              </span>
              <span>
                Cancellations within 4 to 12 hours receive a 50% credit voucher valid for 90 days
                across all arenas.
              </span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#FAF8F5] flex items-start gap-2">
            <span className="material-symbols-outlined text-[#ba1a1a] text-[20px] mt-0.5">
              thunderstorm
            </span>
            <div>
              <span className="text-[12px] font-bold text-[#141e18] block">
                Weather &amp; Floodlight Guarantee
              </span>
              <span>
                In the event of unplayable lightning storms or facility electrical outage, full
                automatic refund is guaranteed.
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-1 w-full py-3 rounded-xl bg-[#064E3B] text-white text-[14px] font-bold hover:bg-[#065F46] transition-colors"
        >
          Understood • Close Policy
        </button>
      </div>
    </div>
  );
};

interface CancelBookingModalProps {
  booking: Booking | null;
  onClose: () => void;
  onConfirmCancel: (bookingId: string) => void;
}

export const CancelBookingModal: React.FC<CancelBookingModalProps> = ({
  booking,
  onClose,
  onConfirmCancel,
}) => {
  if (!booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cancel Booking Confirmation"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl flex flex-col gap-4 fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]">event_busy</span>
          </div>
          <div>
            <h3 className="text-[18px] font-bold text-[#141e18]">
              Cancel Booking #{booking.id}?
            </h3>
            <p className="text-[13px] text-[#3d4a43]">
              {booking.turfName} · {booking.dateLabel}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[13px] text-[#064E3B]">
          <strong>100% Instant Refund:</strong> ₹{booking.totalPaid.toLocaleString('en-IN')} will be
          credited back to your {booking.paymentMethod} account within 5–10 minutes.
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#f7f5f2] text-[#3d4a43] text-[13px] font-bold hover:bg-[#eae7e2] transition-colors"
          >
            Keep Slot
          </button>
          <button
            type="button"
            onClick={() => onConfirmCancel(booking.id)}
            className="px-4 py-2.5 rounded-xl bg-[#ba1a1a] text-white text-[13px] font-bold hover:bg-[#93000a] transition-colors"
          >
            Confirm Cancellation
          </button>
        </div>
      </div>
    </div>
  );
};

interface ClubhouseModalProps {
  club: Club | null;
  onClose: () => void;
  onBookClubSlot: (arenaName: string) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const ClubhouseModal: React.FC<ClubhouseModalProps> = ({
  club,
  onClose,
  onBookClubSlot,
  onShowToast,
}) => {
  if (!club) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Clubhouse Details"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white shadow-2xl p-6 flex flex-col gap-4 fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl ${club.crestBg} ${club.crestText} flex items-center justify-center text-[18px] font-extrabold shadow-md`}
            >
              {club.initials}
            </div>
            <div>
              <h3 className="text-[20px] font-bold text-[#064E3B]">{club.name}</h3>
              <p className="text-[12px] font-bold text-[#735c00] uppercase tracking-wider">
                {club.roleDivision}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6d7770] hover:text-[#064E3B] p-1"
            aria-label="Close Clubhouse"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-[#F4EFEA]">
            <span className="text-[11px] uppercase tracking-wider text-[#6d7770] font-bold block">
              Home Arena
            </span>
            <span className="text-[14px] font-bold text-[#064E3B]">{club.homeArena}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F4EFEA]">
            <span className="text-[11px] uppercase tracking-wider text-[#6d7770] font-bold block">
              Squad Size
            </span>
            <span className="text-[14px] font-bold text-[#064E3B] tabular-nums">
              {club.memberCount} Active Members
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#064E3B] font-bold block">
              {club.nextFixtureLabel}
            </span>
            <span className="text-[14px] font-bold text-[#141e18]">{club.nextFixtureText}</span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#064E3B] text-[#FEF3C7] text-[11px] font-bold">
            {club.statusLabel}
          </span>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              onShowToast(`WhatsApp squad ping sent to ${club.memberCount} members`, 'send');
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-[#f7f5f2] text-[#064E3B] text-[13px] font-bold hover:bg-[#eae7e2] transition-colors"
          >
            Ping Roster
          </button>
          <button
            type="button"
            onClick={() => {
              onBookClubSlot(club.homeArena);
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-[#FEF3C7] text-[13px] font-bold hover:bg-[#065F46] transition-colors"
          >
            Book Home Turf
          </button>
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  defaultSport: string;
  onChangeDefaultSport: (sport: string) => void;
  onShowToast: (msg: string, icon?: string) => void;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    phoneVerified: boolean;
    city: 'Madurai' | 'Bengaluru';
    defaultSport: string;
    avatarUrl?: string;
  } | null;
  onUpdateProfile?: (data: {
    name: string;
    phone: string;
    city: 'Madurai' | 'Bengaluru';
    defaultSport: string;
    avatarUrl?: string;
    newPassword?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onOpenOtpVerify?: () => void;
  onOpenAuth?: () => void;
  onLogout?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  defaultSport,
  onChangeDefaultSport,
  onShowToast,
  user,
  onUpdateProfile,
  onOpenOtpVerify,
  onOpenAuth,
  onLogout,
}) => {
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [phoneInput, setPhoneInput] = useState(user?.phone || '');
  const [cityInput, setCityInput] = useState<'Madurai' | 'Bengaluru'>(user?.city || 'Madurai');
  const [avatarInput, setAvatarInput] = useState(user?.avatarUrl || '');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (open && user) {
      setNameInput(user.name);
      setPhoneInput(user.phone);
      setCityInput(user.city);
      setAvatarInput(user.avatarUrl || '');
      setNewPassword('');
      setErrorMsg('');
    }
  }, [open, user]);

  if (!open) return null;

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setAvatarInput(compressed);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !onUpdateProfile) {
      onShowToast('Player preferences saved', 'check_circle');
      onClose();
      return;
    }
    setErrorMsg('');
    setSaving(true);
    const res = await onUpdateProfile({
      name: nameInput,
      phone: phoneInput,
      city: cityInput,
      defaultSport,
      avatarUrl: avatarInput.trim(),
      newPassword: newPassword.trim() || undefined,
    });
    setSaving(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not update profile');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Player Profile and Preferences"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white shadow-2xl p-6 flex flex-col gap-4 fade-in-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[20px] font-bold text-[#064E3B]">Player Profile &amp; Account</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6d7770] hover:text-[#141e18] p-1"
            aria-label="Close Settings"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {!user ? (
          <div className="flex flex-col gap-3 p-4 rounded-2xl bg-[#F4EFEA]/80 border border-amber-900/10 text-center">
            <p className="text-[13px] text-[#3d4a43] font-medium">
              Sign in or create an account to manage your profile, verify your mobile number via OTP,
              and book turfs.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth?.();
              }}
              className="w-full py-2.5 rounded-xl bg-[#059669] text-white text-[14px] font-bold hover:bg-[#047857]"
            >
              Sign In / Sign Up
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-3">
            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-[#ffdad6] text-[#93000a] text-[12px] font-bold">
                {errorMsg}
              </div>
            )}

            {/* Profile Image Upload & Preview */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F4EFEA]/70 border border-amber-900/10">
              <TurfImage
                src={avatarInput || USER_AVATAR_URL}
                alt={nameInput || 'Profile'}
                fallbackTitle={(nameInput || 'U').slice(0, 2).toUpperCase()}
                className="w-14 h-14 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
              />
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <label className="cursor-pointer px-3 py-1 rounded-lg bg-[#064E3B] text-white text-[11px] font-bold hover:bg-[#065F46] transition-colors">
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                    />
                  </label>
                  {avatarInput && (
                    <button
                      type="button"
                      onClick={() => setAvatarInput('')}
                      className="px-2.5 py-1 rounded-lg bg-white text-[#6d7770] text-[11px] font-bold border border-amber-900/10 hover:text-[#ba1a1a]"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <input
                  type="url"
                  value={avatarInput.startsWith('data:') ? '' : avatarInput}
                  onChange={(e) => setAvatarInput(e.target.value)}
                  placeholder="Or paste image URL..."
                  className="w-full px-2.5 py-1 rounded-lg bg-white text-[11px] font-medium text-[#141e18] border border-amber-900/10 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F4EFEA] text-[14px] font-semibold text-[#141e18] border border-amber-900/10 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#3d4a43]">
                  Mobile Number
                </label>
                {user.phoneVerified ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#064E3B] text-[10px] font-extrabold">
                    ✓ OTP Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenOtpVerify?.();
                    }}
                    className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-extrabold hover:bg-amber-200"
                  >
                    Verify via OTP →
                  </button>
                )}
              </div>
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F4EFEA] text-[14px] font-semibold text-[#141e18] border border-amber-900/10 focus:outline-none"
              />
              {phoneInput !== user.phone && (
                <p className="text-[11px] text-[#B45309] font-semibold mt-1">
                  Changing mobile number requires fresh OTP verification before booking.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                  City
                </label>
                <select
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value as 'Madurai' | 'Bengaluru')}
                  className="w-full px-3 py-2 rounded-xl bg-[#F4EFEA] text-[13px] font-semibold text-[#141e18] border border-amber-900/10 focus:outline-none"
                >
                  <option value="Madurai">Madurai</option>
                  <option value="Bengaluru">Bengaluru</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                  Default Sport
                </label>
                <select
                  value={defaultSport}
                  onChange={(e) => onChangeDefaultSport(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F4EFEA] text-[13px] font-semibold text-[#141e18] border border-amber-900/10 focus:outline-none"
                >
                  <option value="all">All Sports</option>
                  <option value="football">Football &amp; Futsal</option>
                  <option value="cricket">Box Cricket</option>
                  <option value="badminton">Badminton Pro</option>
                  <option value="pickleball">Pickleball &amp; Tennis</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                New Password (optional)
              </label>
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="w-full px-3 py-2 rounded-xl bg-[#F4EFEA] text-[13px] font-semibold text-[#141e18] border border-amber-900/10 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white text-[14px] font-bold hover:bg-[#065F46] transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>

            <button
              type="button"
              onClick={() => onLogout?.()}
              className="w-full py-2.5 rounded-xl bg-[#ffdad6]/70 text-[#ba1a1a] text-[13px] font-bold hover:bg-[#ffdad6] transition-colors flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Logout from Account</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
