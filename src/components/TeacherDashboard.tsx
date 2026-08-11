import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  Layers,
  Award,
  Users,
  Send,
  Calendar,
  AlertTriangle,
  Upload,
  BarChart2
} from 'lucide-react';
import {
  AcademicSession,
  Subject,
  Topic,
  NotesItem,
  Activity,
  ActivitySubmission,
  Assessment,
  LabSession,
  User,
  StudentProfile
} from '../types';

interface TeacherDashboardProps {
  currentUser: User;
  subjects: Subject[];
  topics: Topic[];
  sessions: AcademicSession[];
  notes: NotesItem[];
  activities: Activity[];
  submissions: ActivitySubmission[];
  assessments: Assessment[];
  labSessions: LabSession[];
  students: StudentProfile[];
  onOpenLogSessionModal: () => void;
  onOpenEnterMarksModal: () => void;
  onOpenLabPerformanceModal: () => void;
  onOpenNotesModal: (prefill?: { subjectId: string; unitName: string; topicName: string }) => void;
  onGradeSubmission: (submissionId: string, score: number, feedback: string) => void;
  onSelectStudentProfile: (studentId: string) => void;
  onAddActivity?: (activity: Partial<Activity>) => void;
  classes?: ClassEntity[];
  onSaveSyllabus?: (subjectId: string, topicsList: any[], submitForApproval: boolean) => void;
  onUpdateTopicStatus?: (topicId: string, status: 'completed' | 'in_progress' | 'pending') => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  currentUser,
  subjects,
  topics,
  sessions,
  notes,
  activities,
  submissions,
  assessments,
  labSessions,
  students,
  onOpenLogSessionModal,
  onOpenEnterMarksModal,
  onOpenLabPerformanceModal,
  onOpenNotesModal,
  onGradeSubmission,
  onSelectStudentProfile,
  onAddActivity,
  classes = [],
  onSaveSyllabus,
  onUpdateTopicStatus
}) => {
  const [activeTab, setActiveTab] = useState<'sessions' | 'curriculum' | 'notes' | 'activities' | 'assessments' | 'labs'>('sessions');
  const [selectedSubjId, setSelectedSubjId] = useState('');
  
  // Syllabus builder inputs
  const [unitNumberInput, setUnitNumberInput] = useState('1');
  const [unitNameInput, setUnitNameInput] = useState('');
  const [topicTitleInput, setTopicTitleInput] = useState('');
  const [plannedHoursInput, setPlannedHoursInput] = useState('2');
  const [localDraftTopics, setLocalDraftTopics] = useState<Array<{ unitNumber: number; unitName: string; title: string; plannedHours: number }>>([]);

  const teacherSubjects = subjects.filter((s) => s.teacherId === currentUser.id || s.teacherName.includes('Raj'));

  useEffect(() => {
    if (teacherSubjects.length > 0 && !selectedSubjId) {
      setSelectedSubjId(teacherSubjects[0].id);
    }
  }, [teacherSubjects, selectedSubjId]);

  useEffect(() => {
    if (selectedSubjId) {
      const existingTopics = topics.filter(t => t.subjectId === selectedSubjId);
      setLocalDraftTopics(existingTopics.map(t => ({
        unitNumber: t.unitNumber,
        unitName: t.unitName,
        title: t.title,
        plannedHours: t.plannedHours
      })));
    }
  }, [selectedSubjId, topics]);

  // Activity form states
  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [actTitle, setActTitle] = useState('');
  const [actType, setActType] = useState<'assignment' | 'quiz' | 'presentation' | 'project'>('assignment');
  const [actMaxMarks, setActMaxMarks] = useState('20');
  const [actDueDate, setActDueDate] = useState('');
  const [actDesc, setActDesc] = useState('');
  const [actSubjectId, setActSubjectId] = useState(teacherSubjects[0]?.id || '');
  const [actClassId, setActClassId] = useState('');
  const [actGFormUrl, setActGFormUrl] = useState('');

  useEffect(() => {
    if (teacherSubjects.length > 0 && !actSubjectId) {
      setActSubjectId(teacherSubjects[0].id);
    }
  }, [teacherSubjects]);

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim() || !actDueDate) return;
    if (onAddActivity) {
      onAddActivity({
        subjectId: actSubjectId,
        subjectName: subjects.find(s => s.id === actSubjectId)?.name || 'Course',
        classId: actClassId || (teacherSubjects.find(s => s.id === actSubjectId)?.classId || 'class-cse-a'),
        title: actTitle,
        type: actType,
        dueDate: actDueDate,
        totalMarks: Number(actMaxMarks) || 20,
        description: actDesc,
        gformUrl: actType === 'quiz' ? actGFormUrl : undefined
      });
    }
    setShowAddActivityModal(false);
    setActTitle(''); setActDesc(''); setActGFormUrl('');
  };

  return (
    <div className="space-y-6">
      
      {/* Primary Action Hero Bar */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xs border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Data Capture Console
              </span>
              <span className="text-xs text-slate-300 font-medium">CSE-A Academic Advisor</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold mt-2 leading-tight">
              Welcome, Prof. Raj Kumar
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
              Capture daily academic events (Topic progress, Attendance, Notes, CAT Marks, Lab Experiments).
              The system automatically aggregates progress and updates HOD & Principal analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="teacher-log-session-main-btn"
              onClick={onOpenLogSessionModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Log Academic Session</span>
            </button>

            <button
              id="teacher-cat-marks-btn"
              onClick={onOpenEnterMarksModal}
              className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Record CAT Marks</span>
            </button>

            <button
              id="teacher-lab-score-btn"
              onClick={onOpenLabPerformanceModal}
              className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Layers className="w-4 h-4 text-blue-400" />
              <span>Record Lab Experiment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Class At-A-Glance Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">CSE-A Attendance</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">87%</p>
          <span className="text-[11px] text-slate-500">38 Present / 2 Absent today</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Curriculum Covered</span>
            <BookOpen className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">80%</p>
          <span className="text-[11px] text-emerald-600 font-medium">Unit 2 Normalization Complete</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">CAT 1 Average</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">38.5 / 50</p>
          <span className="text-[11px] text-slate-500">36 Passed / 4 Reappear</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Lab Exp 5 Completed</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">35 / 40</p>
          <span className="text-[11px] text-slate-500">Practical Avg: 17.5 / 20</span>
        </div>

      </div>

      {/* Main Tabbed Interface */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Tab Headers */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'sessions' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Logged Sessions History ({sessions.length})
          </button>
          <button
            onClick={() => setActiveTab('curriculum')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'curriculum' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Curriculum Syllabus Map ({topics.length} Topics)
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'notes' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Class Notes Published ({notes.length})
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'activities' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Assignments & Submissions
          </button>
          <button
            onClick={() => setActiveTab('assessments')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'assessments' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            CAT Exam Scorecards
          </button>
          <button
            onClick={() => setActiveTab('labs')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'labs' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Lab Experiments Log
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          
          {/* SESSIONS TAB */}
          {activeTab === 'sessions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Academic Sessions Stream</h3>
                  <p className="text-xs text-slate-500">Every session ties together Topic, Attendance, Notes, and Activities.</p>
                </div>
                <button
                  onClick={onOpenLogSessionModal}
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log New Session</span>
                </button>
              </div>

              <div className="space-y-3">
                {sessions.map((sess) => (
                  <div key={sess.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                          {sess.subjectCode}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">{sess.subjectName}</span>
                        <span className="text-xs text-slate-500">({sess.className})</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{sess.date}</span>
                        <span>•</span>
                        <span>{sess.timeSlot}</span>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-slate-200/80 text-xs mt-2 space-y-1">
                      <div className="flex items-center justify-between font-semibold text-slate-800">
                        <span>Topic Covered: {sess.topicName}</span>
                        <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-xs font-bold text-[10px]">
                          {sess.topicStatus?.toUpperCase()}
                        </span>
                      </div>
                      {sess.notesText && (
                        <p className="text-slate-600 text-[11px] italic">"{sess.notesText}"</p>
                      )}
                      <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-slate-500">
                        <span>Attendance Recorded: <strong>{sess.presentCount} Present</strong>, <strong className="text-red-600">{sess.absentCount} Absent</strong> ({sess.totalStudents} enrolled)</span>
                        <span className="text-[11px] text-indigo-600 font-semibold">Faculty: {sess.teacherName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CURRICULUM TAB */}
          {activeTab === 'curriculum' && (() => {
            const curSubj = teacherSubjects.find(s => s.id === selectedSubjId) || teacherSubjects[0];
            if (!curSubj) {
              return (
                <div className="text-center py-8 text-slate-500 text-xs font-semibold">
                  No courses are assigned to you.
                </div>
              );
            }
            const subjTopics = topics.filter(t => t.subjectId === curSubj.id);

            return (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Course Syllabus & Curriculum Mapping</h3>
                    <p className="text-xs text-slate-500">Define course units and mark daily topic completion tracks.</p>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Select Course</label>
                    <select
                      value={selectedSubjId}
                      onChange={(e) => setSelectedSubjId(e.target.value)}
                      className="text-xs px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold text-slate-900"
                    >
                      {teacherSubjects.map(s => (
                        <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* APPROVED SYLLABUS STATUS */}
                {curSubj.syllabusStatus === 'approved' && (
                  <div className="space-y-4">
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-medium">
                      ✓ Syllabus approved by HOD. You can track progress and publish lecture notes.
                    </div>

                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {subjTopics.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500 italic">No topics defined for this approved syllabus.</div>
                      ) : (
                        subjTopics.map((t) => (
                          <div key={t.id} className="p-4 bg-white hover:bg-slate-50 transition-colors flex items-center justify-between">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">{t.unitName}</span>
                              <h4 className="font-bold text-slate-900 text-xs mt-0.5">{t.title}</h4>
                              <span className="text-[11px] text-slate-500">Planned Hours: {t.plannedHours} hrs</span>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => onOpenNotesModal && onOpenNotesModal({ subjectId: curSubj.id, unitName: t.unitName, topicName: t.title })}
                                className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-semibold rounded text-[10px] flex items-center gap-1 transition-colors"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Add Notes</span>
                              </button>

                              <select
                                value={t.status}
                                onChange={(e) => {
                                  if (onUpdateTopicStatus) {
                                    onUpdateTopicStatus(t.id, e.target.value as any);
                                  }
                                }}
                                className="text-xs px-2.5 py-1 border border-slate-300 rounded bg-white text-slate-800 font-semibold"
                              >
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                              </select>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* PENDING APPROVAL SYLLABUS STATUS */}
                {curSubj.syllabusStatus === 'pending_approval' && (
                  <div className="space-y-4">
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium">
                      ⏳ Syllabus submitted and awaiting HOD sign-off. Editing is disabled.
                    </div>

                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                      {localDraftTopics.map((t, idx) => (
                        <div key={idx} className="p-4 flex items-center justify-between opacity-75">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">{t.unitName} (Unit {t.unitNumber})</span>
                            <h4 className="font-bold text-slate-900 text-xs mt-0.5">{t.title}</h4>
                            <span className="text-[11px] text-slate-500">Planned Hours: {t.plannedHours} hrs</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* DRAFT OR REJECTED SYLLABUS BUILDER */}
                {(curSubj.syllabusStatus === 'draft' || curSubj.syllabusStatus === 'rejected' || !curSubj.syllabusStatus) && (
                  <div className="space-y-6">
                    {curSubj.syllabusStatus === 'rejected' && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900">
                        <p className="font-bold">⚠️ Syllabus Draft Rejected by HOD</p>
                        <p className="mt-1 font-semibold text-red-700">Remarks: "{curSubj.syllabusRemarks}"</p>
                        <p className="mt-2">Please modify the syllabus units outline and resubmit for approval.</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      
                      {/* Left: Builder Form */}
                      <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-4">
                        <h4 className="font-bold text-slate-950 text-xs uppercase tracking-wider">Add Topic to Syllabus</h4>
                        
                        <div className="space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">Unit Number</label>
                              <input
                                type="number"
                                min={1} max={10}
                                value={unitNumberInput}
                                onChange={(e) => setUnitNumberInput(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                              />
                            </div>
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">Planned Hours</label>
                              <input
                                type="number"
                                min={1} max={12}
                                value={plannedHoursInput}
                                onChange={(e) => setPlannedHoursInput(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Unit Title / Description</label>
                            <input
                              type="text"
                              placeholder="e.g. Unit 1: Introduction to Databases"
                              value={unitNameInput}
                              onChange={(e) => setUnitNameInput(e.target.value)}
                              className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Topic Title</label>
                            <input
                              type="text"
                              placeholder="e.g. Entity-Relationship Model Concepts"
                              value={topicTitleInput}
                              onChange={(e) => setTopicTitleInput(e.target.value)}
                              className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (!unitNameInput.trim() || !topicTitleInput.trim()) return;
                              setLocalDraftTopics(prev => [...prev, {
                                unitNumber: Number(unitNumberInput) || 1,
                                unitName: unitNameInput,
                                title: topicTitleInput,
                                plannedHours: Number(plannedHoursInput) || 2
                              }]);
                              setTopicTitleInput('');
                            }}
                            className="w-full text-center py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold"
                          >
                            + Add Topic to Draft
                          </button>
                        </div>
                      </div>

                      {/* Right: Draft Syllabus Preview & Submit */}
                      <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-950 text-xs uppercase tracking-wider">Proposed Syllabus Outline ({localDraftTopics.length} Topics)</h4>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (onSaveSyllabus) {
                                  onSaveSyllabus(curSubj.id, localDraftTopics, false);
                                }
                              }}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                            >
                              Save Draft
                            </button>
                            <button
                              onClick={() => {
                                if (onSaveSyllabus) {
                                  onSaveSyllabus(curSubj.id, localDraftTopics, true);
                                }
                              }}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                            >
                              Submit to HOD
                            </button>
                          </div>
                        </div>

                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-[300px] overflow-y-auto bg-white">
                          {localDraftTopics.length === 0 ? (
                            <div className="p-8 text-center text-xs text-slate-400 italic">No topics defined yet. Use the left form to build your course syllabus.</div>
                          ) : (
                            localDraftTopics.map((t, idx) => (
                              <div key={idx} className="p-3 hover:bg-slate-50 transition-colors flex items-center justify-between text-xs">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-slate-400">{t.unitName} (Unit {t.unitNumber})</span>
                                  <h5 className="font-bold text-slate-900 mt-0.5">{t.title}</h5>
                                  <span className="text-[11px] text-slate-500">Planned Hours: {t.plannedHours} hrs</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLocalDraftTopics(prev => prev.filter((_, i) => i !== idx));
                                  }}
                                  className="text-red-500 hover:text-red-700 font-bold"
                                >
                                  ✕
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* NOTES TAB */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Class Notes & Study Materials</h3>
                  <p className="text-xs text-slate-500">Published study notes are accessible directly on Student Dashboards.</p>
                </div>
                <button
                  onClick={onOpenNotesModal}
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Publish Class Notes</span>
                </button>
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
                    <p className="text-xs text-slate-600 mt-2 whitespace-pre-line bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      {n.content}
                    </p>
                    {n.resourcesUrl && (
                      <a
                        href={n.resourcesUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline"
                      >
                        <FileText className="w-3.5 h-3.5" /> Download Attached Document PDF
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACTIVITIES TAB */}
          {activeTab === 'activities' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Assignments & Grading Queue</h3>
                  <p className="text-xs text-slate-500">Track student submissions, assign marks and feedback.</p>
                </div>
                <button
                  onClick={() => {
                    if (teacherSubjects.length > 0) {
                      setActSubjectId(teacherSubjects[0].id);
                      setActClassId(teacherSubjects[0].classId || 'class-cse-a');
                    }
                    setShowAddActivityModal(true);
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assign New Work</span>
                </button>
              </div>

              <div className="space-y-4">
                {activities.map((act) => (
                  <div key={act.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-slate-900 text-sm">{act.title}</span>
                      <span className="text-xs text-slate-500 font-medium">Due: {act.dueDate}</span>
                    </div>
                    <p className="text-xs text-slate-600">{act.description}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2">
                      <span>Submissions: <strong>{act.submissionsCount} / {act.totalStudents}</strong></span>
                      <span>Total Marks: {act.totalMarks}</span>
                    </div>
                  </div>
                ))}

                {/* Submissions List */}
                <h4 className="font-bold text-slate-900 text-xs pt-3">Received Student Submissions</h4>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {submissions.map((sub) => (
                    <div key={sub.id} className="p-3 bg-white flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900 block">{sub.studentName} ({sub.registerNo})</span>
                        <span className="text-[11px] text-slate-500">Submitted at {sub.submittedAt}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {sub.status === 'evaluated' ? (
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            Score: {sub.score} / 20
                          </span>
                        ) : (
                          <button
                            onClick={() => onGradeSubmission(sub.id, 18, 'Good work')}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-md text-[11px]"
                          >
                            Grade (Give 18/20)
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ASSESSMENTS TAB */}
          {activeTab === 'assessments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">CAT Exams & Test Performance</h3>
                  <p className="text-xs text-slate-500">Continuous Assessment Test results driving student academic profile metrics.</p>
                </div>
                <button
                  onClick={onOpenEnterMarksModal}
                  className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Enter CAT Marks</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assessments.map((ass) => (
                  <div key={ass.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-slate-900 text-sm">{ass.title}</span>
                      <span className="text-xs text-slate-500">{ass.date}</span>
                    </div>
                    <p className="text-xs text-slate-600">Subject: {ass.subjectName} ({ass.className})</p>
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Class Average</span>
                        <span className="font-bold text-slate-900">{ass.averageScore} / {ass.maxMarks}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Passed</span>
                        <span className="font-bold text-emerald-600">{ass.passedCount} Students</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LABS TAB */}
          {activeTab === 'labs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Lab Experiment Records</h3>
                  <p className="text-xs text-slate-500">Track experiment completion and practical execution scores.</p>
                </div>
                <button
                  onClick={onOpenLabPerformanceModal}
                  className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Log Experiment</span>
                </button>
              </div>

              <div className="space-y-3">
                {labSessions.map((lab) => (
                  <div key={lab.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900 text-sm">Experiment {lab.experimentNo}: {lab.experimentTitle}</span>
                      <span className="text-xs text-slate-500">{lab.date}</span>
                    </div>
                    <p className="text-xs text-slate-500">{lab.subjectName} - {lab.classId}</p>
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                      <span>Completed: <strong>{lab.completedCount} / {lab.totalStudents} Students</strong></span>
                      <span>Avg Practical Score: <strong>{lab.avgPracticalScore} / 20</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Assign Work / Quiz Modal */}
      {showAddActivityModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-slate-800 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-blue-600" />
                Assign Work or Quiz
              </h3>
              <button
                onClick={() => setShowAddActivityModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateActivity} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject</label>
                <select
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  value={actSubjectId}
                  onChange={(e) => {
                    setActSubjectId(e.target.value);
                    const sub = teacherSubjects.find(s => s.id === e.target.value);
                    if (sub) setActClassId(sub.classId || 'class-cse-a');
                  }}
                >
                  {teacherSubjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Class Section</label>
                <select
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  value={actClassId}
                  onChange={(e) => setActClassId(e.target.value)}
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unit 3 DBMS Normalization Assignment"
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    value={actType}
                    onChange={(e) => setActType(e.target.value as any)}
                  >
                    <option value="assignment">Assignment</option>
                    <option value="quiz">Quiz (Google Form)</option>
                    <option value="presentation">Presentation</option>
                    <option value="project">Project</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Marks</label>
                  <input
                    type="number"
                    required
                    value={actMaxMarks}
                    onChange={(e) => setActMaxMarks(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
              </div>

              {actType === 'quiz' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Google Form Link</label>
                  <input
                    type="url"
                    placeholder="https://docs.google.com/forms/d/..."
                    value={actGFormUrl}
                    onChange={(e) => setActGFormUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={actDueDate}
                  onChange={(e) => setActDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description / Instructions</label>
                <textarea
                  placeholder="Enter details, file expectations, etc..."
                  value={actDesc}
                  onChange={(e) => setActDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                >
                  Publish Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
