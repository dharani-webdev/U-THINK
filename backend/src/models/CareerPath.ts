import mongoose, { Document, Schema } from 'mongoose';

export interface ICareerPath extends Document {
  qualification: string; // '10th', '12th', 'Graduate', 'PG'
  stream: string;        // 'Science', 'Commerce', 'Arts'
  subgroup?: string;     // 'PCMC', 'PCMB', 'PCB', etc.
  nextCourses: string[]; // Options for next step
  exams: string[];       // Applicable entrance/competitive exams
  jobs: string[];        // Potential career roles
  colleges: string[];    // Target institutions/types
}

const CareerPathSchema = new Schema<ICareerPath>(
  {
    qualification: {
      type: String,
      required: true,
      trim: true,
    },
    stream: {
      type: String,
      required: true,
      trim: true,
    },
    subgroup: {
      type: String,
      default: '',
      trim: true,
    },
    nextCourses: {
      type: [String],
      default: [],
    },
    exams: {
      type: [String],
      default: [],
    },
    jobs: {
      type: [String],
      default: [],
    },
    colleges: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export const CareerPath = mongoose.models.CareerPath || mongoose.model<ICareerPath>('CareerPath', CareerPathSchema);
export default CareerPath;
