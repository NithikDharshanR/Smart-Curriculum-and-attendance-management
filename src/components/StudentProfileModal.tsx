import React from 'react';
import { StudentProfile } from '../types';
import { X, Award, AlertTriangle, TrendingDown, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

interface StudentProfileModalProps {
  student: StudentProfile | null;
  onClose: () => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  student,
  onClose
}) => {
  if (!student) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-lg">
              {student.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">{student.name}</h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  student.riskLevel === 'high' ? 'bg-red-100 text-red-800' : student.riskLevel === 'moderate' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {student.riskLevel} RISK
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono">Register No: {student.registerNo} • {student.className} ({student.departmentName})</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Academic Profile Stats */}
        <div className="grid grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">Overall Attendance</span>
            <span className={`text-xl font-extrabold ${student.overallAttendance < 75 ? 'text-red-600' : 'text-slate-900'}`}>
              {student.overallAttendance}%
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">Curriculum</span>
            <span className="text-xl font-extrabold text-indigo-600">{student.curriculumProgress}%</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">CAT Average</span>
            <span className="text-xl font-extrabold text-amber-600">{student.catAverage}%</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">Lab Score</span>
            <span className="text-xl font-extrabold text-blue-600">{student.labPerformance}%</span>
          </div>
        </div>

        {/* Trend Summary & Insights */}
        <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-2 text-xs">
          <h4 className="font-bold text-indigo-950 flex items-center gap-1.5 text-sm">
            <AlertTriangle className="w-4 h-4 text-indigo-600" />
            Academic Intelligence Trend Analysis
          </h4>
          <p className="text-indigo-900 leading-relaxed">{student.trendSummary}</p>
          <div className="pt-2 border-t border-indigo-200/60 space-y-1">
            {student.insights.map((ins, i) => (
              <p key={i} className="text-indigo-800 text-[11px] font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" /> {ins}
              </p>
            ))}
          </div>
        </div>

        {/* Weekly Attendance Matrix */}
        <div>
          <h4 className="font-bold text-slate-900 text-xs mb-2">Weekly Attendance Trend Breakdown</h4>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {student.weeklyAttendance.map((w, i) => (
              <div key={i} className="p-2.5 rounded-lg border border-slate-200 bg-white text-center">
                <span className="text-[10px] font-bold text-slate-400 block">{w.week}</span>
                <span className="font-bold text-slate-900">{w.percentage}%</span>
                <span className="text-[10px] text-slate-500 block">{w.presentDays}/{w.totalDays} Present</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold"
          >
            Close Profile
          </button>
        </div>

      </div>
    </div>
  );
};
