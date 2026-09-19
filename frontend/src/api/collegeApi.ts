import api from './axios';
import type { CollegeData } from '../components/CollegeFinder';

// --- Query params accepted by GET /api/colleges/search -----------------------
export interface CollegeSearchParams {
  q?: string; // free-text search (name, city, state, course)
}

// --- Normalise the three possible shapes the backend may return ---------------
function toCollegeData(value: unknown): CollegeData {
  const college = value as Record<string, unknown>;

  // CollegeDB's search endpoint currently returns only id, name, city and
  // state. Fill in the presentation-only fields so those results can still be
  // rendered by the existing cards and detail view.
  return {
    id: String(college.id ?? crypto.randomUUID()),
    name: String(college.name ?? 'Unnamed college'),
    city: String(college.city ?? 'Location not listed'),
    state: String(college.state ?? 'India'),
    type: String(college.type ?? 'Not specified'),
    ranking: Number(college.ranking ?? 0),
    naacGrade: String(college.naacGrade ?? 'N/A'),
    courses: Array.isArray(college.courses) ? college.courses.map(String) : [],
    streams: Array.isArray(college.streams) ? college.streams.map(String) : [],
    avgFees: String(college.avgFees ?? 'Contact college'),
    intake: String(college.intake ?? 'Not listed'),
    estd: Number(college.estd ?? 0),
    website: typeof college.website === 'string' ? college.website : '#',
    description: typeof college.description === 'string'
      ? college.description
      : 'Details are provided by CollegeDB. Check the college website for the latest information.',
    color: typeof college.color === 'string' ? college.color : 'from-violet-600 to-indigo-700',
    tags: Array.isArray(college.tags) ? college.tags.map(String) : ['CollegeDB'],
  };
}

function extractColleges(data: unknown): CollegeData[] {
  const collection = Array.isArray(data)
    ? data
    : (() => {
        const obj = data as Record<string, unknown>;
        // CollegeDB uses `results`; retain the other shapes for compatibility
        // if the backend is later changed to another provider.
        return [obj.results, obj.data, obj.colleges].find(Array.isArray) ?? [];
      })();

  return collection.map(toCollegeData);
}

// --- Public API ---------------------------------------------------------------

/**
 * Search colleges from the backend.
 * CollegeFinder ? collegeApi.searchColleges ? localhost:5000/api/colleges/search
 *              ? CollegeDB ? results[] ? CollegeFinder ? College cards
 */
export const searchColleges = (params: CollegeSearchParams = {}): Promise<CollegeData[]> => {
  const queryParams = new URLSearchParams();
  if (params.q) queryParams.append('q', params.q);

  const qs = queryParams.toString();
  return api
    .get<unknown>(`/api/colleges/search${qs ? `?${qs}` : ''}`)
    .then((r) => extractColleges(r.data));
};
