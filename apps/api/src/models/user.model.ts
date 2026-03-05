import bcrypt from 'bcryptjs';
import mongoose, { type Document, type Model, Schema } from 'mongoose';

import { USER_ROLES, PLAN_TYPES } from 'shared';

export interface IUSer extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string | null;
  firstName: string;
  lastName: string;
  role: string;
  plan: string;
  isEmailVerified: boolean;
  emailVerificationToken: string | null;
  emailVerificationExpires: Date | null;
  passwordResetToken: string | null;
  passwordResetExpires: Date | null;
  refreshTokens: string[]; // For storing active refresh tokens
  oauthProvider: string | null;
  oauthId: string | null;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  comparePassword(password: string): Promise<boolean>;
}

interface IUserModel extends Model<IUSer> {
  findByEmail(email: string): Promise<IUSer | null>;
}

const userSchema = new Schema<IUSer, IUserModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxLength: 254,
    },
    passwordHash: {
      type: String,
      default: null,
      select: false,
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
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.USER,
    },
    plan: {
      type: String,
      enum: Object.values(PLAN_TYPES),
      default: PLAN_TYPES.FREE,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      default: null,
      select: false,
    },
    emailVerificationExpires: {
      type: Date,
      default: null,
      select: false,
    },
    passwordResetToken: {
      type: String,
      default: null,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      default: null,
      select: false,
    },
    refreshTokens: {
      type: [String],
      default: [],
      select: false,
    },
    oauthProvider: {
      type: String,
      default: null,
    },
    oauthId: {
      type: String,
      default: null,
    },
    avatarUrl: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ oauthProvider: 1, oauthId: 1 }, { sparse: true });
userSchema.index({ emailVerificationToken: 1 }, { sparse: true });
userSchema.index({ passwordResetToken: 1 }, { sparse: true });
userSchema.index({ createdAt: -1 });

// Virtual
userSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Instance methods
userSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  if (!this.passwordHash) {
    return false;
  }
  return bcrypt.compare(password, this.passwordHash);
};

// Static methods
userSchema.statics.findByEmail = function (email: string): Promise<IUSer | null> {
  return this.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
};

// Pre-save hook to hash password if modified
userSchema.pre<IUSer>('save', async function () {
  if (this.isModified('passwordHash') && this.passwordHash) {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  }
});

export const User = mongoose.model<IUSer, IUserModel>('User', userSchema);
