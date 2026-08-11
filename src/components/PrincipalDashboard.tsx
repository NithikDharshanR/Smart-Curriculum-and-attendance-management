import React, { useState } from 'react';
import {
  Building2,
  Users,
  GraduationCap,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  BookOpen,
  ArrowUpRight,
  BarChart3,
  Award,
  Layers
} from 'lucide-react';
import { Department, Subject, SystemStats, StudentProfile } from '../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface PrincipalDashboardProps {
  departments: Department[];
  subjects: Subject[];
  stats: SystemStats;
  studentProfiles: StudentProfile[];
  onSelectStudentProfile: (studentId: string) => void;
}

export const PrincipalDashboard: React.FC<PrincipalDashboardProps> = ({
  departments,
  subjects,
  stats,
  studentProfiles,
  onSelectStudentProfile
}) => {
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);

  const activeDepartment = selectedDeptId
    ? departments.find((d) => d.id === selectedDeptId)
    : null;

  const filteredSubjects = selectedDeptId
    ? subjects.filter((s) => s.departmentId === selectedDeptId)
    : subjects;

  const chartData = departments.map((d) => ({
    name: d.code,
    Attendance: d.attendanceAvg,
    Curriculum: d.curriculumAvg,
    CAT_Avg: d.catAvg,
    Lab_Avg: d.labAvg
  }));

  const radarData = departments.map((d) => ({
    department: d.code,
    Attendance: d.attendanceAvg,
    Curriculum: d.curriculumAvg,
    CAT: d.catAvg,
    Lab: d.labAvg
  }));

  return (
    <div className="space-y-6">
      
      {/* Institution Executive Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Institution Attendance</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{stats.overallAttendance}%</p>
            <span className="text-xs font-semibold text-emerald-600">+1.8% vs last month</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Target: 85% mandatory threshold</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Curriculum Progress</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{stats.curriculumCompletionAvg}%</p>
            <span className="text-xs font-semibold text-slate-500">Semester 5 Mid-term</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">180 active subject modules</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">CAT Exam Average</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{stats.catAvgScore}%</p>
            <span className="text-xs font-semibold text-amber-600">CAT 1 Completed</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Passed rate: 89.4%</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Lab Performance</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{stats.labAvgScore}%</p>
            <span className="text-xs font-semibold text-blue-600">Practical Index</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">94% experiments conducted</p>
        </div>

      </div>

      {/* Comparative Department Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Department Comparison Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                Departmental Academic Benchmark Comparison
              </h3>
              <p className="text-xs text-slate-500">Cross-department comparison across Attendance, Curriculum, CAT & Labs</p>
            </div>
            {selectedDeptId && (
              <button
                onClick={() => setSelectedDeptId(null)}
                className="text-xs text-blue-600 hover:underline font-semibold"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="Attendance" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Curriculum" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="CAT_Avg" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Lab_Avg" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Institutional Risk & Priority Alerts */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900">Institutional Priority Alerts</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">Calculated from daily academic event streams</p>

            <div className="space-y-3">
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs">
                <span className="font-bold text-red-900 block">Civil Dept Attendance Dip</span>
                <p className="text-red-700 mt-0.5">Civil Engineering attendance dropped to 84% (4 subjects delayed).</p>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
                <span className="font-bold text-amber-900 block">59 Total Students At Risk</span>
                <p className="text-amber-800 mt-0.5">Attendance below 75% or CAT average under 50% across 4 departments.</p>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
                <span className="font-bold text-emerald-900 block">Mechanical Dept Top Performer</span>
                <p className="text-emerald-800 mt-0.5">Mechanical Engineering leads in Attendance (91%) and Lab Scores (89%).</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <span className="text-[11px] text-slate-400 block font-medium">Drill down into any department below to inspect individual subjects and teachers.</span>
          </div>
        </div>

      </div>

      {/* Department Drill-Down Cards */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-600" />
          Select Department to Drill Down (Institution → Department → Subject)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {departments.map((d) => {
            const isSelected = selectedDeptId === d.id;
            return (
              <div
                key={d.id}
                onClick={() => setSelectedDeptId(isSelected ? null : d.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                    {d.code}
                  </span>
                  <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'rotate-90 text-indigo-600' : 'text-slate-400'}`} />
                </div>
                <h4 className="font-bold text-slate-900 text-sm leading-tight">{d.name}</h4>
                <p className="text-xs text-slate-500 mt-1">HOD: {d.hodName}</p>

                <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Attendance</span>
                    <span className="font-bold text-slate-800">{d.attendanceAvg}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Curriculum</span>
                    <span className="font-bold text-slate-800">{d.curriculumAvg}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Drill-down Subjects View */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {activeDepartment ? `${activeDepartment.name} - Mapped Subject Progress` : 'All Institutional Subject Modules'}
            </h3>
            <p className="text-xs text-slate-500">Tracing institutional averages back to subject faculty & topics</p>
          </div>
          <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-md">
            {filteredSubjects.length} Subjects
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                <th className="py-3 px-4 font-semibold">Subject Code & Name</th>
                <th className="py-3 px-4 font-semibold">Faculty Handle</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Curriculum Topics Progress</th>
                <th className="py-3 px-4 font-semibold">Health Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubjects.map((s) => {
                const pct = Math.round((s.completedTopics / s.totalTopics) * 100);
                return (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono text-indigo-600 font-bold block">{s.code}</span>
                      <span className="font-semibold text-slate-900">{s.name}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{s.teacherName}</td>
                    <td className="py-3 px-4 uppercase text-[10px] font-bold text-slate-600">{s.type}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-28 bg-slate-200 rounded-full h-2 overflow-hidden">
                          <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-semibold text-slate-700">{pct}% ({s.completedTopics}/{s.totalTopics})</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        s.status === 'on_track' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {s.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
