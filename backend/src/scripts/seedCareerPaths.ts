import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CareerPath from '../models/CareerPath.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/uthink';

const pathways = [
  {
    qualification: '10th',
    stream: 'Science',
    subgroup: 'PCMC',
    nextCourses: ['Class 11-12 PCMC', 'Diploma in Computer Science'],
    exams: ['JEE Main', 'JEE Advanced', 'BITSAT', 'State CETs'],
    jobs: ['Software Engineer', 'Data Scientist', 'AI Engineer'],
    colleges: ['IITs', 'NITs', 'IIITs', 'Top State Engineering Colleges'],
  },
  {
    qualification: '10th',
    stream: 'Science',
    subgroup: 'PCMB',
    nextCourses: ['Class 11-12 PCMB'],
    exams: ['NEET', 'JEE Main', 'State CETs'],
    jobs: ['Doctor', 'Biomedical Engineer', 'Pharmacist'],
    colleges: ['AIIMS', 'Top Medical Colleges', 'NITs'],
  },
  {
    qualification: '10th',
    stream: 'Commerce',
    subgroup: 'CEBA',
    nextCourses: ['Class 11-12 Commerce'],
    exams: ['CA Foundation', 'CS Executive Entrance Test', 'CUET'],
    jobs: ['Chartered Accountant', 'Financial Analyst', 'Investment Banker'],
    colleges: ['SRCC', 'Christ University', 'Loyola College'],
  },
  {
    qualification: '12th',
    stream: 'Science',
    subgroup: 'PCMC',
    nextCourses: ['B.Tech Computer Science', 'B.Sc Data Science', 'BCA'],
    exams: ['GATE (later)', 'CAT (later)'],
    jobs: ['Software Developer', 'System Architect', 'Cybersecurity Expert'],
    colleges: ['IITs', 'NITs', 'BITS Pilani'],
  },
];

async function seedDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await CareerPath.deleteMany({});
    console.log('Cleared existing CareerPaths');

    // Insert new data
    await CareerPath.insertMany(pathways);
    console.log('Successfully seeded CareerPaths');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDB();
