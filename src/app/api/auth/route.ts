import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  SESSION_COOKIE_NAME,
  getSessionUser,
  hashSecret,
  normalizePhone,
  readUsersDb,
  signSessionToken,
  toPublicUser,
  verifySecret,
  writeUsersDb,
  type StoredUser,
} from '@/lib/auth';
import { syncUserToFirestore } from '@/lib/firebase-sync';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function setSessionCookie(res: NextResponse, userId: string) {
  const token = signSessionToken(userId);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });
}

function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({
      success: true,
      user: user ? toPublicUser(user) : null,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, payload } = body;
    const db = await readUsersDb();

    switch (action) {
      case 'SIGNUP': {
        const name = String(payload?.name || '').trim();
        const email = String(payload?.email || '').trim().toLowerCase();
        const phone = normalizePhone(String(payload?.phone || ''));
        const password = String(payload?.password || '');
        const city = payload?.city === 'Bengaluru' ? 'Bengaluru' : 'Madurai';

        if (!name || name.length < 2) {
          return NextResponse.json({ success: false, error: 'Please enter your full name' }, { status: 400 });
        }
        if (!email.includes('@')) {
          return NextResponse.json({ success: false, error: 'Please enter a valid email address' }, { status: 400 });
        }
        if (phone.replace(/\D/g, '').length < 10) {
          return NextResponse.json({ success: false, error: 'Please enter a valid 10-digit mobile number' }, { status: 400 });
        }
        if (password.length < 6) {
          return NextResponse.json({ success: false, error: 'Password must be at least 6 characters' }, { status: 400 });
        }

        const existing = db.users.find(
          (u) => u.email.toLowerCase() === email || u.phone === phone
        );
        if (existing) {
          return NextResponse.json(
            { success: false, error: 'An account with this email or mobile number already exists. Please Sign In.' },
            { status: 409 }
          );
        }

        const otp = generateOtpCode();
        const newUser: StoredUser = {
          id: `usr-${Date.now()}`,
          name,
          email,
          phone,
          phoneVerified: false,
          passwordHash: hashSecret(password),
          city,
          defaultSport: 'all',
          otpHash: hashSecret(otp),
          otpExpiresAt: Date.now() + 5 * 60 * 1000,
          createdAt: new Date().toISOString(),
        };

        db.users.push(newUser);
        await writeUsersDb(db);
        void syncUserToFirestore(toPublicUser(newUser));

        console.log(`[TURF-ARENA OTP] Mobile ${phone} verification code: ${otp}`);

        const res = NextResponse.json({
          success: true,
          user: toPublicUser(newUser),
          otpSent: true,
          devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
        });
        setSessionCookie(res, newUser.id);
        return res;
      }

      case 'LOGIN': {
        const identifier = String(payload?.identifier || '').trim();
        const password = String(payload?.password || '');

        if (!identifier || !password) {
          return NextResponse.json(
            { success: false, error: 'Please enter email/mobile and password' },
            { status: 400 }
          );
        }

        const normalizedEmail = identifier.toLowerCase();
        const normalizedPhone = normalizePhone(identifier);

        const user = db.users.find(
          (u) =>
            u.email.toLowerCase() === normalizedEmail ||
            (normalizedPhone && u.phone === normalizedPhone)
        );

        if (!user || !verifySecret(password, user.passwordHash)) {
          return NextResponse.json(
            { success: false, error: 'Invalid email/mobile or password' },
            { status: 401 }
          );
        }

        const res = NextResponse.json({
          success: true,
          user: toPublicUser(user),
        });
        setSessionCookie(res, user.id);
        return res;
      }

      case 'SEND_OTP': {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
          return NextResponse.json({ success: false, error: 'Please sign in first' }, { status: 401 });
        }
        const idx = db.users.findIndex((u) => u.id === sessionUser.id);
        if (idx === -1) {
          return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        const targetPhone = payload?.phone ? normalizePhone(String(payload.phone)) : db.users[idx].phone;
        if (targetPhone.replace(/\D/g, '').length < 10) {
          return NextResponse.json({ success: false, error: 'Invalid mobile number' }, { status: 400 });
        }

        const otp = generateOtpCode();
        if (targetPhone !== db.users[idx].phone) {
          db.users[idx].phone = targetPhone;
          db.users[idx].phoneVerified = false;
        }
        db.users[idx].otpHash = hashSecret(otp);
        db.users[idx].otpExpiresAt = Date.now() + 5 * 60 * 1000;
        await writeUsersDb(db);

        console.log(`[TURF-ARENA OTP] Mobile ${targetPhone} verification code: ${otp}`);

        return NextResponse.json({
          success: true,
          user: toPublicUser(db.users[idx]),
          devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
        });
      }

      case 'VERIFY_OTP': {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
          return NextResponse.json({ success: false, error: 'Please sign in first' }, { status: 401 });
        }
        const idx = db.users.findIndex((u) => u.id === sessionUser.id);
        if (idx === -1) {
          return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        const code = String(payload?.otp || '').trim();
        const user = db.users[idx];

        if (!user.otpHash || !user.otpExpiresAt) {
          return NextResponse.json({ success: false, error: 'Please request an OTP first' }, { status: 400 });
        }
        if (Date.now() > user.otpExpiresAt) {
          return NextResponse.json({ success: false, error: 'OTP expired. Please request a new OTP.' }, { status: 400 });
        }
        if (!verifySecret(code, user.otpHash)) {
          return NextResponse.json({ success: false, error: 'Incorrect OTP code. Please try again.' }, { status: 400 });
        }

        user.phoneVerified = true;
        delete user.otpHash;
        delete user.otpExpiresAt;
        await writeUsersDb(db);
        void syncUserToFirestore(toPublicUser(user));

        return NextResponse.json({
          success: true,
          user: toPublicUser(user),
        });
      }

      case 'VERIFY_FIREBASE_PHONE_TOKEN': {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
          return NextResponse.json({ success: false, error: 'Please sign in first' }, { status: 401 });
        }
        const idx = db.users.findIndex((u) => u.id === sessionUser.id);
        if (idx === -1) {
          return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        const idToken = String(payload?.idToken || '').trim();
        const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
        if (!idToken || !apiKey) {
          return NextResponse.json(
            { success: false, error: 'Missing Firebase token or API key' },
            { status: 400 }
          );
        }

        const verifyRes = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          }
        );

        const verifyData = await verifyRes.json();
        const fbUser = verifyData?.users?.[0];
        if (!verifyRes.ok || !fbUser?.phoneNumber) {
          return NextResponse.json(
            { success: false, error: 'Firebase phone verification token could not be verified' },
            { status: 401 }
          );
        }

        const user = db.users[idx];
        const verifiedPhone = normalizePhone(fbUser.phoneNumber);
        if (verifiedPhone) {
          user.phone = verifiedPhone;
        }
        user.phoneVerified = true;
        delete user.otpHash;
        delete user.otpExpiresAt;
        await writeUsersDb(db);
        void syncUserToFirestore(toPublicUser(user));

        return NextResponse.json({
          success: true,
          user: toPublicUser(user),
        });
      }

      case 'UPDATE_PROFILE': {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
          return NextResponse.json({ success: false, error: 'Please sign in first' }, { status: 401 });
        }
        const idx = db.users.findIndex((u) => u.id === sessionUser.id);
        if (idx === -1) {
          return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        const user = db.users[idx];
        const nextName = String(payload?.name || user.name).trim();
        const nextPhone = payload?.phone ? normalizePhone(String(payload.phone)) : user.phone;
        const nextCity = payload?.city === 'Bengaluru' ? 'Bengaluru' : 'Madurai';
        const nextSport = String(payload?.defaultSport || user.defaultSport || 'all');
        const nextAvatarUrl =
          typeof payload?.avatarUrl === 'string' ? payload.avatarUrl.trim() : user.avatarUrl;
        const newPassword = String(payload?.newPassword || '');

        if (nextName.length < 2) {
          return NextResponse.json({ success: false, error: 'Name must be at least 2 characters' }, { status: 400 });
        }
        if (nextPhone.replace(/\D/g, '').length < 10) {
          return NextResponse.json({ success: false, error: 'Please enter a valid 10-digit mobile number' }, { status: 400 });
        }

        const phoneConflict = db.users.some((u) => u.id !== user.id && u.phone === nextPhone);
        if (phoneConflict) {
          return NextResponse.json(
            { success: false, error: 'This mobile number is already linked to another account' },
            { status: 409 }
          );
        }

        if (nextPhone !== user.phone) {
          user.phone = nextPhone;
          user.phoneVerified = false;
        }
        user.name = nextName;
        user.city = nextCity;
        user.defaultSport = nextSport;
        if (nextAvatarUrl !== undefined) {
          user.avatarUrl = nextAvatarUrl;
        }

        if (newPassword) {
          if (newPassword.length < 6) {
            return NextResponse.json(
              { success: false, error: 'New password must be at least 6 characters' },
              { status: 400 }
            );
          }
          user.passwordHash = hashSecret(newPassword);
        }

        await writeUsersDb(db);
        void syncUserToFirestore(toPublicUser(user));
        return NextResponse.json({
          success: true,
          user: toPublicUser(user),
        });
      }

      case 'LOGOUT': {
        const res = NextResponse.json({ success: true });
        res.cookies.set(SESSION_COOKIE_NAME, '', {
          httpOnly: true,
          sameSite: 'lax',
          path: '/',
          maxAge: 0,
        });
        return res;
      }

      default:
        return NextResponse.json({ success: false, error: 'Invalid auth action' }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
