import mongoose, { Document, Schema } from 'mongoose';

export interface IRoadmap extends Document {
  userId: mongoose.Types.ObjectId;
  classLevel: string;
  stream: string;
  targetGoal: string;
  aiSuggestedExam: string;
  selectedExam: string;
  aiSuggestedDegree: string;
  selectedDegree: string;
  roadmapVersion: number;
  stages: any[]; // The generated roadmap stages
  jobs: string[];
  pgOptions: string[];
  phdOptions: string[];
}

const RoadmapSchema = new Schema<IRoadmap>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    classLevel: { type: String, default: '' },
    stream: { type: String, default: '' },
    targetGoal: { type: String, default: '' },
    aiSuggestedExam: { type: String, default: '' },
    selectedExam: { type: String, default: '' },
    aiSuggestedDegree: { type: String, default: '' },
    selectedDegree: { type: String, default: '' },
    roadmapVersion: { type: Number, default: 1 },
    stages: [Schema.Types.Mixed],
    jobs: { type: [String], default: [] },
    pgOptions: { type: [String], default: [] },
    phdOptions: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Roadmap = mongoose.models.Roadmap || mongoose.model<IRoadmap>('Roadmap', RoadmapSchema);
export default Roadmap;

