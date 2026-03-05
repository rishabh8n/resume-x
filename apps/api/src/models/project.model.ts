import mongoose, { type Document, Schema } from 'mongoose';

export interface IProject extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  description: string | null;
  link: string | null;
  technologies: string[] | null;
  startDate: string | null; // ISO date string YYYY-MM
  endDate: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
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
      maxLength: 200,
    },
    description: {
      type: String,
      default: null,
      trim: true,
      maxLength: 2000,
    },
    link: {
      type: String,
      default: null,
      trim: true,
      maxLength: 500,
    },
    technologies: {
      type: [String],
      default: null,
    },
    startDate: {
      type: String,
      default: null,
    },
    endDate: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

projectSchema.index({ userId: 1 });

export const Project = mongoose.model<IProject>('Project', projectSchema);
