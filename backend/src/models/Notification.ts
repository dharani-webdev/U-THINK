import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  organization: string;
  type: 'GOVT_JOB' | 'PRIVATE_JOB' | 'COMPETITIVE_EXAM' | 'SCHOLARSHIP' | 'INTERNSHIP';
  qualification: string[];
  level: string[]; // e.g. ['10th', '12th', 'Undergraduate', 'Postgraduate', 'Diploma']
  degree: string[];
  branch: string[];
  stream: string[];
  specialization: string[];
  ageLimit?: {
    minAge?: number;
    maxAge?: number;
    description?: string;
  };
  location: string;
  requiredSkills: string[];
  examType?: string; // e.g. 'Civil Services', 'Engineering Entrance', 'Medical Entrance', 'Banking'
  vacancies?: string | number;
  salary?: string;
  applicationStart?: Date;
  applicationLastDate: Date;
  lastDate?: Date;
  examDate?: Date | null;
  eligibility: string;
  applicationFee?: string;
  officialLink: string;
  source: string;
  publishedDate: Date;
  status: 'OPEN' | 'CLOSING_SOON' | 'UPCOMING' | 'CLOSED';
  isVerified: boolean;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
      index: true,
    },
    organization: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['GOVT_JOB', 'PRIVATE_JOB', 'COMPETITIVE_EXAM', 'SCHOLARSHIP', 'INTERNSHIP'],
      required: true,
      index: true,
    },
    qualification: {
      type: [String],
      default: ['Any Graduate'],
      index: true,
    },
    level: {
      type: [String],
      default: ['Undergraduate'],
      index: true,
    },
    degree: {
      type: [String],
      default: [],
    },
    branch: {
      type: [String],
      default: [],
    },
    stream: {
      type: [String],
      default: [],
    },
    specialization: {
      type: [String],
      default: [],
    },
    ageLimit: {
      minAge: { type: Number, default: 18 },
      maxAge: { type: Number, default: 35 },
      description: { type: String, default: '' },
    },
    location: {
      type: String,
      default: 'All India',
      index: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    examType: {
      type: String,
      default: 'General',
    },
    vacancies: {
      type: Schema.Types.Mixed,
      default: 'Not Specified',
    },
    salary: {
      type: String,
      default: '',
    },
    applicationStart: {
      type: Date,
      default: Date.now,
    },
    applicationLastDate: {
      type: Date,
      required: true,
      index: true,
    },
    lastDate: {
      type: Date,
    },
    examDate: {
      type: Date,
      default: null,
    },
    eligibility: {
      type: String,
      required: true,
    },
    applicationFee: {
      type: String,
      default: 'Refer official brochure',
    },
    officialLink: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      required: true,
    },
    publishedDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['OPEN', 'CLOSING_SOON', 'UPCOMING', 'CLOSED'],
      default: 'OPEN',
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      default: 'General',
      index: true,
    },
  },
  { timestamps: true }
);

export const Notification = mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
export default Notification;
