import React from 'react';
import { Building2, MapPin, Calendar, ExternalLink, IndianRupee } from 'lucide-react';

interface LiveJobProps {
  job: any; // We can type this based on the JSearch response, using any for flexibility here
}

export default function LiveJobCard({ job }: LiveJobProps) {
  // Format date nicely
  const postedDate = new Date(job.job_posted_at_datetime_utc || new Date()).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-all flex flex-col justify-between space-y-4 font-sans relative group">
      
      {/* Upper Content */}
      <div className="space-y-4">
        {/* Header (Company & Location) */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
              {job.job_title}
            </h3>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <Building2 className="w-4 h-4 shrink-0 text-slate-400" />
              <span className="font-medium">{job.employer_name || 'Confidential'}</span>
            </div>
          </div>
          {job.job_employment_type && (
            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider whitespace-nowrap">
              {job.job_employment_type.replace('_', ' ')}
            </span>
          )}
        </div>

        {/* Location & Salary */}
        <div className="flex flex-wrap gap-y-2 gap-x-4 text-xs font-medium text-slate-600">
          <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            {job.job_city ? `${job.job_city}, ${job.job_country}` : (job.job_location || job.job_country || 'Remote / Unspecified')}
          </div>
          
          {(job.job_min_salary || job.job_max_salary) && (
            <div className="flex items-center gap-1.5 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 text-emerald-700">
              <IndianRupee className="w-3.5 h-3.5" />
              {job.job_min_salary ? job.job_min_salary.toLocaleString() : ''} 
              {job.job_min_salary && job.job_max_salary ? ' - ' : ''} 
              {job.job_max_salary ? job.job_max_salary.toLocaleString() : ''} 
              {job.job_salary_currency ? ` ${job.job_salary_currency}` : ''}
            </div>
          )}
        </div>

        {/* Snippet / Description */}
        <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">
          {job.job_description || 'No description provided by the employer.'}
        </p>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          Posted: {postedDate}
        </div>
        
        <a 
          href={job.job_apply_link} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-sm"
        >
          Apply Now
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
