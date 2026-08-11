import React from 'react';
import { Role, User } from '../types';
import { Info, Plus, RefreshCw } from 'lucide-react';

interface RoleBannerProps {
  currentRole: Role;
  currentUser: User;
  onLogSessionClick?: () => void;
  onRefreshData?: () => void;
}

export const RoleBanner: React.FC<RoleBannerProps> = ({
  currentRole,
  currentUser,
  onLogSessionClick,
  onRefreshData
}) => {
  const roleDescriptions: Record<Role, { title: string; title_sub?: string; subtitle: string; actionText?: string }> = {
    admin: {
      title: 'Admin Context: Academic Operations & Structure Management',
      title_sub: 'Configure Years, Semesters, Departments, Classes, Teachers, Students & User RBAC permissions.',
      subtitle: 'Manage institution configuration and audit system events.'
    },
    principal: {
      title: 'Principal Context: Institutional Aggregations & Performance Insights',
      title_sub: 'Bird-eye view across 2,450 students, 145 teachers, and 4 departments with multi-level drill down.',
      subtitle: 'Evaluate overall attendance, curriculum completion, and CAT performance.'
    },
    hod: {
      title: 'HOD Context: Computer Science Department Operations',
      title_sub: 'Department curriculum completion (81%), attendance trends (87%), delayed subjects, and student risk interventions.',
      subtitle: 'Trace department numbers back to individual subjects, classes, and teachers.'
    },
    teacher: {
      title: 'Teacher Context: Primary Data Creator (Prof. Raj Kumar)',
      title_sub: 'Record daily sessions, topic completion, attendance, publish notes, assign work, log CAT & lab marks.',
      subtitle: 'Create academic events that drive system calculations.',
      actionText: 'Log Daily Academic Session'
    },
    student: {
      title: 'Student Context: Personal Academic Dashboard (Arun Kumar)',
      title_sub: 'View today\'s class timeline, access notes, track weekly attendance trends (86%), submit assignments, check CAT marks.',
      subtitle: 'Track your personal academic progress and submit coursework.'
    }
  };

  const info = roleDescriptions[currentRole];

  return (
    <div className="bg-slate-100 text-slate-800 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-slate-200 text-slate-600 shrink-0">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-900">{info.title}</span>
                <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                  {currentRole.toUpperCase()}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {info.title_sub}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
            {currentRole === 'teacher' && onLogSessionClick && (
              <button
                id="banner-log-session-btn"
                onClick={onLogSessionClick}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Session</span>
              </button>
            )}

            {onRefreshData && (
              <button
                id="banner-refresh-btn"
                onClick={onRefreshData}
                className="px-2.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors border border-slate-300 cursor-pointer"
                title="Sync System Calculations"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Data</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
