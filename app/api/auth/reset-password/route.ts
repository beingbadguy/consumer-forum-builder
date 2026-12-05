import { NextRequest, NextResponse } from 'next/server';
import { usersRepo, activityRepo } from '@/app/lib/repository';
import { hashPassword } from '@/app/lib/auth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/app/lib/rateLimit';

const FIFTEEN_MIN_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`reset:ip:${ip}`, {
      limit: 10,
      windowMs: FIFTEEN_MIN_MS,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(
        ipLimit,
        'Too many password reset attempts. Please wait before trying again.'
      );
    }

    const { token, newPassword } = await req.json();

    if (!token || typeof token !== 'string' || !newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'A valid reset link and a password of at least 8 characters are required.' },
        { status: 400 }
      );
    }

    const allUsers = await usersRepo.list();
    const user = allUsers.find(
      (u) =>
        u.resetPasswordToken === token &&
        u.resetPasswordExpires &&
        new Date(u.resetPasswordExpires).getTime() > Date.now()
    );

    if (!user) {
      return NextResponse.json({ error: 'Reset link is invalid or has expired' }, { status: 400 });
    }

    const passwordHash = await hashPassword(newPassword);
    await usersRepo.update(user._id, {
      passwordHash,
      resetPasswordToken: undefined,
      resetPasswordExpires: undefined,
    });

    await activityRepo.log({
      userId: user._id,
      userEmail: user.email,
      action: 'PASSWORD_RESET_COMPLETED',
    });

    return NextResponse.json({ message: 'Password has been updated successfully. You may now log in.' });
  } catch {
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}

