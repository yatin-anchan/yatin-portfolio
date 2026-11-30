import type { Request, Response } from 'express';
import { findPublicProfile } from '../services/profile.service.js';

export async function getProfile(
  _req: Request,
  res: Response,
): Promise<void> {
  const profile = await findPublicProfile();

  if (!profile) {
    res.status(404).json({
      error: {
        code: 'PROFILE_NOT_FOUND',
        message: 'Profile not found.',
      },
    });
    return;
  }

  res.status(200).json({
    data: profile,
  });
}