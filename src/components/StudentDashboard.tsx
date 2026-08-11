import React, { useState } from 'react';
import {
  User,
  StudentProfile,
  AcademicSession,
  NotesItem,
  Activity,
  ActivitySubmission,
  Assessment,
  AssessmentMark,
  LabSession
} from '../types';
import {
  GraduationCap,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  BookOpen,
  FileText,
  Upload,
  Send,
  Award,
  Layers,
  Sparkles,
  Calendar
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface StudentDashboardProps {
  currentUser: User;
  studentProfile: StudentProfile;
  sessions: AcademicSession[];
  notes: NotesItem[];
  activities: Activity[];
  submissions: ActivitySubmission[];
  assessments: Assessment[];
  assessmentMarks: AssessmentMark[];
  labSessions: LabSession[];
  onSubmitAssignment: (activityId: string, content: string, fileName: string) => void;
  onOpenNotesModal: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  currentUser,
  studentProfile,
  sessions,
  notes,
  activities,
  submissions,
  assessments,
  assessmentMarks,
  labSessions,
  onSubmitAssignment,
  onOpenNotesModal
}) => {
  const [activeTab, setActiveTab] = useState<'today' | 'attendance' | 'notes' | 'assignments' | 'results'>('today');
  const [submitText, setSubmitText] = useState('');
  const [submitFileName, setSubmitFileName] = useState('');
  const [selectedActId, setSelectedActId] = useState<string>('act-1');

  const myMarks = assessmentMarks.filter((m) => m.studentId === currentUser.id || m.studentName.includes('Arun'));
  const currentActivity = activities.find((a) => a.id === selectedActId) || activities[0];

  const handleAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitText) return;
    onSubmitAssignment(selectedActId, submitText, submitFileName || 'Arun_Assignment3.pdf');
    setSubmitText('');
    setSubmitFileName('');
    alert('Assignment successfully submitted to Prof. Raj Kumar!');
  };

  return (
    <div className="space-y-6">
      
      {/* Student Welcome Header & Unified Profile Card */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xs border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-blue-500/30"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">{currentUser.name}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  Reg No: {currentUser.registerNo || '312421104012'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Computer Science & Engineering • CSE-A (Semester 5)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-800/80 p-3 rounded-xl border border-slate-700/80">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <span className="text-slate-400 block font-medium">Academic Status</span>
              <span className="font-bold text-amber-300">Moderate Risk (Attendance Trend)</span>
            </div>
          </div>
        </div>

        {/* Unified Academic Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-800 text-center">
          <div className="p-2 rounded-lg bg-slate-800/40">
            <span className="text-[10px] uppercase text-slate-400 block">Weekly Attendance</span>
            <span className="text-xl font-extrabold text-amber-400">{studentProfile.overallAttendance}%</span>
            <span className="text-[10px] text-amber-300 block">4-Wk Avg</span>
          </div>

          <div className="p-2 rounded-lg bg-slate-800/40">
            <span className="text-[10px] uppercase text-slate-400 block">Curriculum Progress</span>
            <span className="text-xl font-extrabold text-indigo-400">{studentProfile.curriculumProgress}%</span>
            <span className="text-[10px] text-slate-300 block">Topics Done</span>
          </div>

          <div className="p-2 rounded-lg bg-slate-800/40">
            <span className="text-[10px] uppercase text-slate-400 block">CAT 1 Average</span>
            <span className="text-xl font-extrabold text-emerald-400">{studentProfile.catAverage}%</span>
            <span className="text-[10px] text-emerald-300 block">Passed</span>
          </div>

          <div className="p-2 rounded-lg bg-slate-800/40">
            <span className="text-[10px] uppercase text-slate-400 block">Lab Score</span>
            <span className="text-xl font-extrabold text-blue-400">{studentProfile.labPerformance}%</span>
            <span className="text-[10px] text-blue-300 block">Practical</span>
          </div>

          <div className="p-2 rounded-lg bg-slate-800/40 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase text-slate-400 block">Assignments</span>
            <span className="text-xl font-extrabold text-purple-400">{studentProfile.assignmentCompletionRate}%</span>
            <span className="text-[10px] text-purple-300 block">Submissions</span>
          </div>
        </div>
      </div>

      {/* Intelligent Trend Alert Banner */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block text-sm text-amber-950">Academic Intelligence System Alert</span>
          <p className="mt-0.5 text-amber-800">{studentProfile.trendSummary}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {studentProfile.insights.map((ins, idx) => (
              <span key={idx} className="bg-amber-100/80 text-amber-900 px-2 py-0.5 rounded-md font-medium text-[11px]">
                • {ins}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Student Navigation Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('today')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'today' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Today's Academic Timeline
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'attendance' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Attendance Progress Trend
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'notes' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Class Notes & Material
          </button>
          <button
            onClick={() => setActiveTab('assignments')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'assignments' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Assignments & Submissions
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'results' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            CAT Marks & Lab Scores
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          
          {/* TODAY'S TIMELINE */}
          {activeTab === 'today' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Today's Academic Session Agenda</h3>
                  <p className="text-xs text-slate-500">Live captured events for 10 Aug 2026</p>
                </div>
                <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-md">
                  CSE-A Semester 5
                </span>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">CS501 - Database Management Systems</span>
                        <span className="px-2 py-0.5 rounded-xs text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          ATTENDANCE: PRESENT
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">Topic: Normalization (1NF, 2NF, 3NF & Functional Dependencies)</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Faculty: Prof. Raj Kumar • 09:00 AM - 10:00 AM</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('notes')}
                    className="text-xs font-semibold text-indigo-600 hover:underline shrink-0"
                  >
                    View Notes
                  </button>
                </div>

                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">CS502L - Database & Data Structures Lab</span>
                        <span className="px-2 py-0.5 rounded-xs text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          ATTENDANCE: PRESENT
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">Experiment 5: SQL Triggers & Stored Procedures</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Faculty: Prof. Raj Kumar • Practical Score: 18/20</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/30 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">MA501 - Discrete Mathematics</span>
                        <span className="px-2 py-0.5 rounded-xs text-[10px] font-bold bg-amber-100 text-amber-800">
                          ASSIGNMENT DUE TOMORROW
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">Topic: Graph Theory & Trees recurrence relations</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Faculty: Dr. G. Gupta</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('assignments')}
                    className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-semibold shrink-0"
                  >
                    Submit Assignment
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ATTENDANCE TREND */}
          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Weekly Attendance Progress Trend</h3>
                  <p className="text-xs text-slate-500">Calculated weekly from daily theory & lab session attendance entries.</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={studentProfile.weeklyAttendance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis domain={[60, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="percentage" stroke="#f59e0b" strokeWidth={3} dot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs pt-3 border-t border-slate-100">
                  {studentProfile.weeklyAttendance.map((w, i) => (
                    <div key={i} className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-[10px] font-bold text-slate-500 block">{w.week}</span>
                      <span className="font-bold text-slate-900 text-sm">{w.percentage}%</span>
                      <span className="text-[10px] text-slate-400 block">{w.presentDays}/{w.totalDays} days</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CLASS NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Class Notes & Study Material Library</h3>
                  <p className="text-xs text-slate-500">Published by your subject faculty after sessions.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notes.map((n) => (
                  <div key={n.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                        {n.subjectName}
                      </span>
                      <span className="text-xs text-slate-400">{n.date}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{n.topicName}</h4>
                    <p className="text-xs text-slate-600 mt-2 whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {n.content}
                    </p>
                    {n.resourcesUrl && (
                      <a
                        href={n.resourcesUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline"
                      >
                        <FileText className="w-3.5 h-3.5" /> Download PDF Lecture Material
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ASSIGNMENTS & SUBMISSION */}
          {activeTab === 'assignments' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Submit Course Assignments</h3>
                <p className="text-xs text-slate-500">Upload your work directly for teacher evaluation.</p>
              </div>

              <form onSubmit={handleAssignmentSubmit} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Activity / Assignment</label>
                  <select
                    value={selectedActId}
                    onChange={(e) => setSelectedActId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium"
                  >
                    {activities.map((act) => (
                      <option key={act.id} value={act.id}>
                        {act.subjectName} - {act.title} (Due: {act.dueDate})
                      </option>
                    ))}
                  </select>
                </div>

                {currentActivity && (
                  <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800 text-xs">{currentActivity.title}</span>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold uppercase">{currentActivity.type}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{currentActivity.description}</p>
                    <div className="flex gap-4 text-[10px] text-slate-400">
                      <span>Due: <strong>{currentActivity.dueDate}</strong></span>
                      <span>Max Marks: <strong>{currentActivity.totalMarks}</strong></span>
                    </div>

                    {currentActivity.gformUrl && (
                      <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                        <div className="p-3 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between text-emerald-950 font-bold text-xs">
                          <span className="flex items-center gap-1.5">
                            <Send className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                            Embedded Google Forms Quiz: {currentActivity.title}
                          </span>
                          <a
                            href={currentActivity.gformUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold"
                          >
                            Open in New Tab
                          </a>
                        </div>
                        <div className="relative w-full aspect-video min-h-[450px]">
                          <iframe
                            src={currentActivity.gformUrl.includes('embedded=true') ? currentActivity.gformUrl : (currentActivity.gformUrl.includes('?') ? `${currentActivity.gformUrl}&embedded=true` : `${currentActivity.gformUrl}?embedded=true`)}
                            className="absolute inset-0 w-full h-full border-none"
                            title="Google Forms Quiz"
                            allowFullScreen
                          >
                            Loading…
                          </iframe>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Submission Solution Notes / Answers</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide your solution summary or paste code / working notes here..."
                    value={submitText}
                    onChange={(e) => setSubmitText(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Upload Work File</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      id="assignment-file-upload"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setSubmitFileName(file.name);
                        }
                      }}
                      className="hidden"
                    />
                    <label
                      htmlFor="assignment-file-upload"
                      className="px-4 py-2 border border-slate-300 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer font-semibold text-slate-700 flex items-center gap-1.5 border-dashed"
                    >
                      <Upload className="w-4 h-4 text-slate-500" />
                      <span>{submitFileName || 'Choose File...'}</span>
                    </label>
                    {submitFileName && (
                      <span className="text-[10px] text-slate-400 font-medium">Ready to attach</span>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Assignment Work</span>
                </button>
              </form>
            </div>
          )}

          {/* CAT MARKS & RESULTS */}
          {activeTab === 'results' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">CAT Marks & Lab Scorecards</h3>
                <p className="text-xs text-slate-500">Official marks entered by subject faculty.</p>
              </div>

              <div className="space-y-3">
                {myMarks.map((m) => (
                  <div key={m.id} className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">Database Management Systems (CS501)</span>
                      <span className="text-xs text-slate-500">Continuous Assessment Test 1 (CAT 1)</span>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-extrabold text-indigo-600 block">{m.marksObtained} / {m.maxMarks}</span>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Grade {m.grade} ({m.percentage}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
