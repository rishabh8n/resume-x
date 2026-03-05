import mongoose, { type Document, Schema } from 'mongoose';

export interface IProfile extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  title: string | null;
  summary: string | null;
  location: string | null;
  phone: string | null;
  email: string | null;
  linkedin: string | null;
  github: string | null;
  website: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const profileSchema = new Schema<IProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxLength: 50,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxLength: 50,
    },
    title: {
      type: String,
      default: null,
      trim: true,
      maxLength: 100,
    },
    summary: {
      type: String,
      default: null,
      trim: true,
      maxLength: 2000,
    },
    location: {
      type: String,
      default: null,
      trim: true,
      maxLength: 100,
    },
    phone: {
      type: String,
      default: null,
      trim: true,
      maxLength: 20,
    },
    email: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
      maxLength: 254,
    },
    linkedin: {
      type: String,
      default: null,
      trim: true,
      maxLength: 100,
    },
    github: {
      type: String,
      default: null,
      trim: true,
      maxLength: 100,
    },
    website: {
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

profileSchema.index({ userId: 1 }, { unique: true });

export const Profile = mongoose.model<IProfile>('Profile', profileSchema);
