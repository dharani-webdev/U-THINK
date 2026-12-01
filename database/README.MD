# U-THINK Database Architecture (MongoDB + Mongoose)

This directory contains database connection logic, Mongoose schemas, seed scripts, data generator utilities, and output text datasets for U-THINK.

## 📁 Directory Layout

- **`models/`**:
  - `User.js`: User profile and authentication schema.
  - `QuizResult.js`: Aptitude test evaluation schema.
  - `SavedPathway.js`: Saved career specializations schema.
  - `TrackedExam.js`: Entrance exams tracked by user schema.
  - `Reminder.js`: Personalized exam deadline reminders schema.
- **`seeds/`**:
  - `seedExams.js`: Populates sample entrance exam records into MongoDB.
- **`scripts/`**: Utility scripts (`.js`, `.cjs`, `.py`) for exam data processing, degree generation, patch fixes, and dataset maintenance.
- **`data/`**: Processed data text files (`.txt`).
- **`connection.js`**: Shared Mongoose connection helper.
- **`initDB.js`**: Database initialization script.

## 🚀 Running Database Seeds & Initialization

To initialize database data and populate sample entrance exams:

```bash
# Seed exam records
node database/seeds/seedExams.js

# Initialize database collections
node database/initDB.js
```
