import mongoose from 'mongoose';
import { Skill, type ISkill } from '@/models';
import { AppError } from '@/lib/app-error';
import type { SkillInput, SkillBulkInput } from 'shared';
import { ApiResponse } from '@/lib/api-response';
import { asyncHandler } from '@/lib/async-handler';
import type { RequestHandler } from 'express';

export const getSkills: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;

  const skills = await Skill.find({ userId }).sort({ category: 1, name: 1 });

  return res.status(200).json(ApiResponse({ skills }, 'Skills retrieved successfully'));
});

export const addSkill: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const skillInput = req.body as SkillInput;

  const existingSkill = await Skill.findOne({
    userId,
    name: { $regex: new RegExp(`^${skillInput.name}$`, 'i') },
  });

  if (existingSkill) {
    throw AppError.conflict('Skill with the same name already exists');
  }

  const skill = await Skill.create({ ...skillInput, userId });

  return res.status(201).json(ApiResponse({ skill }, 'Skill added successfully'));
});

export const updateSkill: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const skillId = req.params.id;
  const skillInput = req.body as SkillInput;
  const skill = await Skill.findOneAndUpdate(
    { _id: skillId, userId },
    { $set: skillInput },
    { new: true, runValidators: true },
  );
  if (!skill) {
    throw AppError.notFound('Skill not found');
  }
  return res.status(200).json(ApiResponse({ skill }, 'Skill updated successfully'));
});

export const deleteSkill: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const skillId = req.params.id;
  const skill = await Skill.deleteOne({ _id: skillId, userId });
  if (skill.deletedCount === 0) {
    throw AppError.notFound('Skill not found');
  }
  return res.status(204).json(ApiResponse(null, 'Skill deleted successfully'));
});

export const bulkReplaceSkills: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const { skills } = req.body as SkillBulkInput;

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    await Skill.deleteMany({ userId }, { session });

    const skillDocs = skills.map((skill) => ({
      ...skill,
      userId: new mongoose.Types.ObjectId(userId),
    }));
    const createdSkills = await Skill.insertMany(skillDocs, { session });
    await session.commitTransaction();
    return res
      .status(200)
      .json(ApiResponse({ skills: createdSkills }, 'Skills replaced successfully'));
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
});
