import { asyncHandler } from '@/lib/async-handler';
import type { RequestHandler } from 'express';
import { Profile, Skill, type IProfile } from '@/models';
import { User } from '@/models';
import { AppError } from '@/lib/app-error';
import type { ProfileInput } from 'shared';
import { ApiResponse } from '@/lib/api-response';

export const getUserProfile: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) {
    throw AppError.unauthorized('User not authenticated');
  }

  let profile = await Profile.findOne({ userId });
  if (!profile) {
    const user = await User.findById(userId);
    if (!user) {
      throw AppError.notFound('User not found');
    }
    profile = await Profile.create({
      userId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    });
  }

  return res.status(200).json(ApiResponse({ profile }, 'Profile retrieved successfully'));
});

export const updateUserProfile: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) {
    throw AppError.unauthorized('User not authenticated');
  }
  const profileInput = req.body as ProfileInput;
  const profile = await Profile.findOneAndUpdate(
    { userId },
    { $set: profileInput },
    { returnDocument: 'after', upsert: true, runValidators: true },
  );

  if (!profile) throw AppError.notFound('Profile not found');

  await User.findByIdAndUpdate(userId, {
    firstName: profile.firstName,
    lastName: profile.lastName,
  });

  return res.status(200).json(ApiResponse({ profile }, 'Profile updated successfully'));
});

export const getSettings: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) {
    throw AppError.unauthorized('User not authenticated');
  }

  const user = await User.findById(userId).select(
    'email role plan isEmailVerified oauthProvider createdAt',
  );

  if (!user) {
    throw AppError.notFound('User not found');
  }

  return res.status(200).json(
    ApiResponse(
      {
        settings: {
          email: user.email,
          role: user.role,
          plan: user.plan,
          isEmailVerified: user.isEmailVerified,
          oauthProvider: user.oauthProvider,
          hasPassword: !!user.passwordHash,
          createdAt: user.createdAt,
        },
      },
      'User settings retrieved successfully',
    ),
  );
});

export const getProfileImport: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) {
    throw AppError.unauthorized('User not authenticated');
  }

  const [profile, skills] = await Promise.all([
    Profile.findOne({ userId }),
    Skill.find({ userId }).lean(),
  ]);

  if (!profile) {
    throw AppError.notFound('Profile not found');
  }

  return res.status(200).json(
    ApiResponse(
      {
        profile: {
          firstName: profile.firstName,
          lastName: profile.lastName,
          title: profile.title,
          summary: profile.summary,
          location: profile.location,
          phone: profile.phone,
          email: profile.email,
          linkedIn: profile.linkedin,
          github: profile.github,
          website: profile.website,
        },
        skills: skills.map((s) => ({
          name: s.name,
          proficiency: s.proficiency,
          category: s.category,
        })),
      },
      'Profile import data retrieved successfully',
    ),
  );
});
