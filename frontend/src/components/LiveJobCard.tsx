import React from 'react';
import { Building2, MapPin, Calendar, ExternalLink, IndianRupee, Sparkles, Flame, ShieldCheck } from 'lucide-react';

interface LiveJobProps {
  job: any;
}

export default function LiveJobCard({ job }: LiveJobProps) {
  // Format posted date or time ago
  const getTimeAgo = (dateStr: string) => {
    if (!dateStr) return 'Recently posted';
    const posted = new Date(dateStr).getTime();
    const diffMs = Date.now() - posted;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 5) return '🔥 Just now';
    if (diffMins < 60) return `⚡ ${diffMins} mins ago`;
    if (diffHours < 24) return `🕒 ${diffHours} hr${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays <= 7) return `📅 ${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isFresh = job.is_fresh || (job.job_posted_at_datetime_utc && (Date.now() - new Date(job.job_posted_at_datetime_utc).getTime() < 3600 * 1000 * 2));

  return (
    <div className={`glass-card rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between space-y-4 font-sans relative group border ${
      isFresh ? 'border-indigo-300/80 bg-gradient-to-br from-indigo-50/40 via-white to-blue-50/30 shadow-md shadow-indigo-500/10 hover:border-indigo-500' : 'border-slate-200/80 bg-white/90 hover:border-blue-400 hover:shadow-xl'
    }`}>

      {/* Upper Content */}
      <div className="space-y-3.5">

        {/* Badges row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {isFresh ? (
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-xs animate-pulse">
              <Sparkles className="w-3 h-3 fill-white" /> FRESH INJECTION
            </span>
          ) : (
            <span className="bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-blue-500" /> Verified Market Posting
            </span>
          )}

          {job.job_employment_type && (
            <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider whitespace-nowrap">
              {job.job_employment_type.replace('_', ' ')}
            </span>
          )}
        </div>
        
        {/* Title & Employer */}
        <div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight">
            {job.job_title}
          </h3>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-600 font-bold">
            <Building2 className="w-4 h-4 shrink-0 text-slate-400" />
            <span className="text-slate-800">{job.employer_name || 'Confidential Employer'}</span>
          </div>
        </div>

        {/* Location & Salary Chips */}
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-1.5 bg-slate-100/80 px-2.5 py-1 rounded-lg border border-slate-200/60">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span>{job.job_city ? `${job.job_city}, ${job.job_country}` : (job.job_location || job.job_country || 'Remote / Pan India')}</span>
          </div>
          
          {(job.job_min_salary || job.job_max_salary) && (
            <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-800 font-bold">
              <IndianRupee className="w-3.5 h-3.5 shrink-0" />
              <span>
                {job.job_min_salary ? job.job_min_salary.toLocaleString() : ''} 
                {job.job_min_salary && job.job_max_salary ? ' - ' : ''} 
                {job.job_max_salary ? job.job_max_salary.toLocaleString() : ''} 
                {job.job_salary_currency ? ` ${job.job_salary_currency}` : ''}
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed font-sans">
          {job.job_description || 'No detailed description provided.'}
        </p>
      </div>

      {/* Footer */}
      <div className="pt-3.5 border-t border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{getTimeAgo(job.job_posted_at_datetime_utc)}</span>
        </div>
        
        <a 
          href={job.job_apply_link} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-extrabold px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-500/20 hover:scale-105 active:scale-95"
        >
          <span>Apply Now</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

