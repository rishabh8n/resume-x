import mongoose, { type Document, Schema } from 'mongoose';

export type SkillProficiency = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface ISkill extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  proficiency: SkillProficiency | null;
  category: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const skillSchema = new Schema<ISkill>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxLength: 100,
    },
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert', null],
      default: null,
    },
    category: {
      type: String,
      default: null,
      trim: true,
      maxLength: 100,
    },
  },
  {
    timestamps: true,
  },
);

skillSchema.index({ userId: 1 });

export const Skill = mongoose.model<ISkill>('Skill', skillSchema);
