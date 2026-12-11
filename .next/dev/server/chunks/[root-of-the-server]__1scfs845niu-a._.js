module.exports = [
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/fs/promises [external] (fs/promises, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs/promises", () => require("fs/promises"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[project]/apps/web/src/app/api/turf-sync/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic,
    "revalidate",
    ()=>revalidate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs/promises [external] (fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$lib$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/src/lib/auth.ts [app-route] (ecmascript)");
;
;
;
;
const dynamic = 'force-dynamic';
const revalidate = 0;
function formatHour(hour) {
    if (hour === 24 || hour === 0) return '12:00 AM';
    const period = hour >= 12 && hour < 24 ? 'PM' : 'AM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    const padH = displayHour < 10 ? `0${displayHour}` : `${displayHour}`;
    return `${padH}:00 ${period}`;
}
function isHourInOperatingHours(turf, h) {
    const open = turf.operatingHours?.openHour ?? 6;
    const close = turf.operatingHours?.closeHour ?? 23;
    if (open === 0 && (close === 24 || close === 0)) return true;
    if (close > open) return h >= open && h < close;
    return h >= open || h < close;
}
function checkConsecutiveAvailability(turf, dateStr, startHour, durationHours, existingBookings, blockedSlots, isLeaveDate) {
    if (isLeaveDate) {
        return {
            isAvailable: false,
            conflictReason: 'Turf is closed for maintenance/leave on this date'
        };
    }
    const endHour = startHour + durationHours;
    for(let h = startHour; h < endHour; h++){
        if (!isHourInOperatingHours(turf, h)) {
            return {
                isAvailable: false,
                conflictReason: `Hour ${formatHour(h)} is outside operating hours`
            };
        }
        const isBlocked = blockedSlots.some((b)=>b.turfId === turf.id && b.dateStr === dateStr && b.hour === h);
        if (isBlocked) {
            return {
                isAvailable: false,
                conflictReason: `Slot ${formatHour(h)} is blocked by owner`
            };
        }
        const overlap = existingBookings.find((b)=>b.turfId === turf.id && b.dateStr === dateStr && b.status !== 'Cancelled' && b.status !== 'Rejected' && h >= b.startHour && h < b.endHour);
        if (overlap) {
            return {
                isAvailable: false,
                conflictReason: `Slot ${formatHour(h)} is already booked`
            };
        }
    }
    return {
        isAvailable: true
    };
}
function isShuttleCourtTurf(turf) {
    const s = `${turf.sport || ''} ${turf.name || ''}`.toLowerCase();
    return s.includes('badminton') || s.includes('shuttle');
}
function resolveShuttleMemberPrice(rules, membersCount, multiplier) {
    if (rules.length === 0) return null;
    const sortedAsc = [
        ...rules
    ].sort((a, b)=>a.membersCount - b.membersCount);
    const ceiling = sortedAsc.find((r)=>r.membersCount >= membersCount);
    if (ceiling) return Math.round(ceiling.priceRupees * multiplier);
    const maxRule = sortedAsc[sortedAsc.length - 1];
    const extraMembers = Math.max(0, membersCount - maxRule.membersCount);
    const perHr = maxRule.priceRupees + extraMembers * (maxRule.priceRupees / maxRule.membersCount) * 0.5;
    return Math.round(perHr * multiplier);
}
function calculateDynamicPrice(turf, durationHours, membersCount) {
    if (!isShuttleCourtTurf(turf)) {
        return Math.round(turf.defaultHourlyRate * durationHours);
    }
    const rules = turf.pricingRules || [];
    const exact = rules.find((r)=>r.durationHours === durationHours && r.membersCount === membersCount);
    if (exact) return exact.priceRupees;
    const durationRules = rules.filter((r)=>r.durationHours === durationHours);
    const durPrice = resolveShuttleMemberPrice(durationRules, membersCount, 1);
    if (durPrice !== null) return durPrice;
    if (durationHours !== 1) {
        const oneHrRules = rules.filter((r)=>r.durationHours === 1);
        const oneHrPrice = resolveShuttleMemberPrice(oneHrRules, membersCount, durationHours);
        if (oneHrPrice !== null) return oneHrPrice;
    }
    return Math.round(turf.defaultHourlyRate * durationHours);
}
async function getDbFilePath() {
    const candidates = [
        __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].resolve(process.cwd(), '..', '..', 'data', 'turf-db.json'),
        __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].resolve(process.cwd(), 'data', 'turf-db.json'),
        __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].resolve(process.cwd(), '..', 'data', 'turf-db.json')
    ];
    for (const c of candidates){
        try {
            await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].access(c);
            return c;
        } catch  {}
    }
    return candidates[0];
}
async function readDb() {
    const targetPath = await getDbFilePath();
    try {
        const content = await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].readFile(targetPath, 'utf-8');
        return JSON.parse(content);
    } catch  {
        return {
            turfs: [],
            leaves: [],
            blockedSlots: [],
            bookings: []
        };
    }
}
async function writeDb(state) {
    const targetPath = await getDbFilePath();
    await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].mkdir(__TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(targetPath), {
        recursive: true
    });
    await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].writeFile(targetPath, JSON.stringify(state, null, 2), 'utf-8');
}
async function GET() {
    try {
        const db = await readDb();
        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: true,
            data: db,
            ...db
        });
    } catch (err) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            error: err.message
        }, {
            status: 500
        });
    }
}
async function POST(req) {
    try {
        const body = await req.json();
        const { action, payload } = body;
        const db = await readDb();
        switch(action){
            case 'CREATE_TURF':
                {
                    const { turf } = payload;
                    if (!turf || !turf.name) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            success: false,
                            error: 'Invalid turf payload'
                        }, {
                            status: 400
                        });
                    }
                    const exists = db.turfs.some((t)=>t.id === turf.id);
                    if (exists) {
                        db.turfs = db.turfs.map((t)=>t.id === turf.id ? {
                                ...t,
                                ...turf
                            } : t);
                    } else {
                        db.turfs.unshift(turf);
                    }
                    await writeDb(db);
                    return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        success: true,
                        turf
                    });
                }
            case 'CREATE_BOOKING':
                {
                    const sessionUser = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$lib$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSessionUser"])();
                    if (!sessionUser) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            success: false,
                            error: 'Please Sign In to book a turf',
                            code: 'AUTH_REQUIRED'
                        }, {
                            status: 401
                        });
                    }
                    if (!sessionUser.phoneVerified) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            success: false,
                            error: 'Please verify your mobile number via OTP before booking',
                            code: 'OTP_REQUIRED'
                        }, {
                            status: 403
                        });
                    }
                    const { turfId, dateStr, startHour, durationHours, membersCount, customerName, customerPhone, customerTeam, notes, totalPriceRupees: customTotalPrice } = payload;
                    const turf = db.turfs.find((t)=>t.id === turfId);
                    if (!turf) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            success: false,
                            error: 'Turf not found'
                        }, {
                            status: 404
                        });
                    }
                    const isLeave = db.leaves.some((l)=>l.turfId === turfId && l.dateStr === dateStr);
                    const check = checkConsecutiveAvailability(turf, dateStr, Number(startHour), Number(durationHours), db.bookings, db.blockedSlots, isLeave);
                    if (!check.isAvailable) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            success: false,
                            error: check.conflictReason || 'Selected slots are not available'
                        }, {
                            status: 400
                        });
                    }
                    const computedPrice = calculateDynamicPrice(turf, Number(durationHours), Number(membersCount || 10));
                    const endHour = Number(startHour) + Number(durationHours);
                    const newBooking = {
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
                        totalPriceRupees: typeof customTotalPrice === 'number' && customTotalPrice > 0 ? customTotalPrice : computedPrice,
                        status: 'Confirmed',
                        customerName: sessionUser.name || customerName || 'Web Player',
                        customerPhone: sessionUser.phone || customerPhone || '+91 98765 43210',
                        customerTeam: customerTeam || 'Web Booking',
                        notes: notes || '',
                        createdAt: new Date().toISOString()
                    };
                    db.bookings.push(newBooking);
                    await writeDb(db);
                    return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        success: true,
                        booking: newBooking
                    });
                }
            case 'UPDATE_BOOKING_STATUS':
                {
                    const { bookingId, status } = payload;
                    const booking = db.bookings.find((b)=>b.id === bookingId);
                    if (!booking) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            success: false,
                            error: 'Booking not found'
                        }, {
                            status: 404
                        });
                    }
                    booking.status = status;
                    await writeDb(db);
                    return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        success: true,
                        booking
                    });
                }
            default:
                return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    success: false,
                    error: 'Invalid action'
                }, {
                    status: 400
                });
        }
    } catch (err) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            error: err.message
        }, {
            status: 500
        });
    }
}
}),
"[project]/apps/web/src/lib/auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SESSION_COOKIE_NAME",
    ()=>SESSION_COOKIE_NAME,
    "getSessionUser",
    ()=>getSessionUser,
    "hashSecret",
    ()=>hashSecret,
    "normalizePhone",
    ()=>normalizePhone,
    "readUsersDb",
    ()=>readUsersDb,
    "signSessionToken",
    ()=>signSessionToken,
    "toPublicUser",
    ()=>toPublicUser,
    "verifySecret",
    ()=>verifySecret,
    "verifySessionToken",
    ()=>verifySessionToken,
    "writeUsersDb",
    ()=>writeUsersDb
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs/promises [external] (fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/headers.js [app-route] (ecmascript)");
;
;
;
;
const SESSION_COOKIE_NAME = 'turf_session';
const SESSION_SECRET = process.env.TURF_AUTH_SECRET || 'turf-arena-local-hmac-secret-2026-keep-safe';
function hashSecret(value) {
    const salt = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(16).toString('hex');
    const derived = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].scryptSync(value, salt, 64).toString('hex');
    return `${salt}:${derived}`;
}
function verifySecret(value, storedHash) {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex) return false;
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].scryptSync(value, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].timingSafeEqual(keyBuf, derivedBuf);
}
function normalizePhone(raw) {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
    if (raw.trim().startsWith('+')) return `+${digits}`;
    return digits ? `+${digits}` : '';
}
function toPublicUser(u) {
    return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        phoneVerified: u.phoneVerified,
        city: u.city,
        defaultSport: u.defaultSport,
        avatarUrl: u.avatarUrl,
        createdAt: u.createdAt
    };
}
function signSessionToken(userId) {
    const exp = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
    const payload = `${userId}.${exp}`;
    const sig = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
    return `${payload}.${sig}`;
}
function verifySessionToken(token) {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [userId, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!userId || !Number.isFinite(exp) || Date.now() > exp) return null;
    const expectedSig = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createHmac('sha256', SESSION_SECRET).update(`${userId}.${expStr}`).digest('hex');
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expectedSig, 'hex');
    if (a.length !== b.length || !__TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].timingSafeEqual(a, b)) return null;
    return userId;
}
async function getUsersDbPath() {
    const candidates = [
        __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].resolve(process.cwd(), '..', '..', 'data', 'users-db.json'),
        __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].resolve(process.cwd(), 'data', 'users-db.json'),
        __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].resolve(process.cwd(), '..', 'data', 'users-db.json')
    ];
    for (const c of candidates){
        try {
            await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].access(__TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(c));
            return c;
        } catch  {}
    }
    return candidates[0];
}
async function readUsersDb() {
    const filePath = await getUsersDbPath();
    try {
        const raw = await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].readFile(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        return {
            users: Array.isArray(parsed?.users) ? parsed.users : []
        };
    } catch  {
        return {
            users: []
        };
    }
}
async function writeUsersDb(db) {
    const filePath = await getUsersDbPath();
    await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].mkdir(__TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(filePath), {
        recursive: true
    });
    await __TURBOPACK__imported__module__$5b$externals$5d2f$fs$2f$promises__$5b$external$5d$__$28$fs$2f$promises$2c$__cjs$29$__["default"].writeFile(filePath, JSON.stringify(db, null, 2), 'utf-8');
}
async function getSessionUser() {
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const userId = verifySessionToken(token);
    if (!userId) return null;
    const db = await readUsersDb();
    return db.users.find((u)=>u.id === userId) || null;
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1scfs845niu-a._.js.map