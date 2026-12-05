import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { usersRepo, activityRepo } from '@/app/lib/repository';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/app/lib/rateLimit';

const FIFTEEN_MIN_MS = 15 * 60 * 1000;
const GENERIC_SUCCESS_MSG =
  'If an account exists with this email, a password reset link has been sent.';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`forgot:ip:${ip}`, {
      limit: 5,
      windowMs: FIFTEEN_MIN_MS,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(
        ipLimit,
        'Too many password reset requests. Please wait before trying again.'
      );
    }

    const { email } = await req.json();
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const emailLimit = checkRateLimit(`forgot:email:${cleanEmail}`, {
      limit: 3,
      windowMs: FIFTEEN_MIN_MS,
    });
    if (!emailLimit.allowed) {
      return rateLimitResponse(
        emailLimit,
        'Too many reset requests for this email. Please wait before trying again.'
      );
    }

    const user = await usersRepo.findByEmail(cleanEmail);

    if (user) {
      const resetToken = 'rst_' + crypto.randomBytes(24).toString('hex');
      const resetExpires = new Date(Date.now() + 3600000); // 1 hour

      await usersRepo.update(user._id, {
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetExpires,
      });

      await activityRepo.log({
        userId: user._id,
        userEmail: user.email,
        action: 'PASSWORD_RESET_REQUESTED',
      });
    }

    // Always return the same generic message to prevent email enumeration
    return NextResponse.json({ message: GENERIC_SUCCESS_MSG });
  } catch {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}

