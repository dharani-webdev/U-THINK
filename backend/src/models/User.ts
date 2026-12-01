import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  phoneNumber?: string;
  phoneVerified?: boolean;
  otpCode?: string;
  otpExpiresAt?: Date | null;
  // Basic personal
  dob?: Date;
  gender?: string;
  // Location
  state?: string;
  district?: string;
  city?: string;
  // Academic
  classLevel?: string;   // 'Class 10th', 'Class 11th', 'Class 12th', 'Diploma', etc.
  qualification?: string; // '10th', '12th', 'Graduate', 'PG'
  board?: string;        // CBSE, ICSE, State Board, etc.
  stream?: string;       // MPC, BiPC, CEC, HEC, etc.
  subgroup?: string;     // PCMC, PCMB, etc.
  targetExam?: string;   // JEE, NEET, EAPCET, etc.
  careerGoal?: string;   // e.g. Software Engineer
  degree?: string;       // e.g. Engineering/ BE/ B Tech, Architecture, etc.
  specialization?: string; // e.g. Computer Science, Cardiology, etc.
  marks?: number;        // Percentage or CGPA
  languages?: string[];  // e.g. ['Telugu', 'English', 'Hindi']
  interests?: string[];  // e.g. ['Engineering', 'AI', 'Tech']
  skills?: string[];     // e.g. ['Python', 'Data Structures', 'AutoCAD', 'React', 'Problem Solving']
  // Profile media & misc
  photoURL?: string;
  bio?: string;
  streamPreference?: string; // legacy field kept for compatibility
  // Profile state
  profileStrength: number;   // 0–100
  profileComplete: boolean;  // true after profile setup wizard is done
  lastLogin: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    phoneNumber: {
      type: String,
      default: '',
      trim: true,
    },
    phoneVerified: {
      type: Boolean,
      default: false,
    },
    otpCode: {
      type: String,
      default: '',
    },
    otpExpiresAt: {
      type: Date,
      default: null,
    },
    // Personal
    dob: { type: Date, default: null },
    gender: { type: String, default: '' },
    // Location
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    city: { type: String, default: '' },
    // Academic
    classLevel: { type: String, default: '' },
    qualification: { type: String, default: '' },
    board: { type: String, default: '' },
    stream: { type: String, default: '' },
    subgroup: { type: String, default: '' },
    targetExam: { type: String, default: '' },
    careerGoal: { type: String, default: '' },
    degree: { type: String, default: '' },
    specialization: { type: String, default: '' },
    marks: { type: Number, default: null },
    languages: { type: [String], default: [] },
    interests: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    // Media & misc
    photoURL: { type: String, default: '' },
    bio: { type: String, default: '' },
    streamPreference: { type: String, default: '' },
    // Profile state
    profileStrength: { type: Number, default: 5 },
    profileComplete: { type: Boolean, default: false },
    lastLogin: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Encrypt password before saving
UserSchema.pre<IUser>('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match entered user password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword: string): Promise<boolean> {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// Omit password from JSON serialization
UserSchema.set('toJSON', {
  transform: (_doc, ret: Record<string, any>) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

/**
 * Compute profileStrength (5–100) based on filled fields.
 * Base 5 = account exists. Each field group adds points.
 */
export function computeProfileStrength(user: Partial<IUser>): number {
  let score = 5; // base — just having an account
  if (user.name) score += 5;
  if (user.dob) score += 5;
  if (user.gender) score += 5;
  if (user.state && user.city) score += 10;
  if (user.classLevel && user.board) score += 5;
  if (user.qualification) score += 5;
  if (user.stream) score += 5;
  if (user.subgroup) score += 5;
  if (user.degree) score += 5;
  if (user.specialization) score += 5;
  if (user.targetExam || user.careerGoal) score += 10;
  if (user.marks) score += 5;
  if (user.languages && user.languages.length > 0) score += 5;
  if (user.interests && user.interests.length > 0) score += 10;
  if (user.photoURL) score += 10;
  if (user.bio) score += 5;
  // aptitudeComplete is a bonus passed separately — see profileController
  return Math.min(score, 100);
}

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;
