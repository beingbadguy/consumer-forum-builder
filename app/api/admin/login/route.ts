import { NextRequest, NextResponse } from 'next/server';
import { usersRepo, activityRepo } from '@/app/lib/repository';
import { verifyPassword, hashPassword, createToken, setAuthCookie } from '@/app/lib/auth';
import { seedInitialAdmin } from '@/app/lib/db';
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
  rateLimitResponse,
} from '@/app/lib/rateLimit';

const FIFTEEN_MIN_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`admin-login:ip:${ip}`, {
      limit: 10,
      windowMs: FIFTEEN_MIN_MS,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(
        ipLimit,
        'Too many sign-in attempts. Please wait before trying again.'
      );
    }

    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const accountLimit = checkRateLimit(`admin-login:acct:${ip}:${cleanEmail}`, {
      limit: 5,
      windowMs: FIFTEEN_MIN_MS,
    });
    if (!accountLimit.allowed) {
      return rateLimitResponse(
        accountLimit,
        'Too many sign-in attempts for this account. Please wait before trying again.'
      );
    }

    let user = await usersRepo.findByEmail(cleanEmail);

    const envAdminEmail = (process.env.ADMIN_EMAIL || 'admin@consumermitra.gov.in')
      .toLowerCase()
      .trim();
    const envAdminPassword = process.env.ADMIN_PASSWORD || 'Admin@ConsumerMitra2026';

    // Ensure initial admin is seeded if logging in with configured admin credentials
    if (!user && cleanEmail === envAdminEmail) {
      await seedInitialAdmin();
      user = await usersRepo.findByEmail(cleanEmail);
    }

    if (!user) {
      return NextResponse.json({ error: 'Invalid administrator credentials' }, { status: 401 });
    }

    if (user.accountStatus === 'suspended') {
      return NextResponse.json({ error: 'This account has been suspended.' }, { status: 403 });
    }

    let isMatch = await verifyPassword(password, user.passwordHash);

    // If env ADMIN_PASSWORD was updated after initial seed, sync the admin hash on valid env match
    if (!isMatch && cleanEmail === envAdminEmail && password === envAdminPassword) {
      const updatedHash = await hashPassword(envAdminPassword);
      await usersRepo.update(user._id, {
        passwordHash: updatedHash,
        role: 'admin',
        accountStatus: 'active',
      });
      isMatch = true;
    }

    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid administrator credentials' }, { status: 401 });
    }

    if (user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Administrator access is required for this console.' },
        { status: 403 }
      );
    }

    await usersRepo.update(user._id, { lastLoginAt: new Date() });

    await activityRepo.log({
      userId: user._id,
      userEmail: user.email,
      userName: user.name,
      action: 'ADMIN_LOGIN',
      metadata: { ip },
    });

    const token = createToken({
      userId: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json(
      {
        message: 'Signed in successfully',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { headers: rateLimitHeaders(accountLimit) }
    );

    setAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json({ error: 'Unable to sign in right now' }, { status: 500 });
  }
}
