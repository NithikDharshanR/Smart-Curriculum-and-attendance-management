import React, { useState } from 'react';
import {
  Users,
  BookOpen,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Search,
  ChevronRight,
  UserCheck,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  Layers,
  Award,
  Plus,
  Check,
  X,
  PlusCircle,
  Building2,
  Inbox,
  UserPlus,
  Download
} from 'lucide-react';
import { Department, Subject, StudentProfile, ClassEntity, User } from '../types';
import { exportToCSV } from '../utils/exporter';

interface HODDashboardProps {
  department: Department;
  subjects: Subject[];
  classes: ClassEntity[];
  users?: User[];
  studentProfiles: StudentProfile[];
  onSelectStudentProfile: (studentId: string) => void;
  onAddClass?: (classEntity: Partial<ClassEntity>) => void;
  onAddSubject?: (subj: Partial<Subject>) => void;
  onAssignClassAdvisor?: (classId: string, teacherUserId: string, advisorName?: string) => void;
  onAssignSubjectTeacher?: (subjectId: string, teacherUserId: string, teacherName?: string) => void;
  onAssignStudentToClass?: (studentId: string, classId: string) => void;
  onUpdateSyllabusStatus?: (subjectId: string, status: 'approved' | 'rejected', remarks?: string) => void;
}

export const HODDashboard: React.FC<HODDashboardProps> = ({
  department,
  subjects,
  classes,
  users = [],
  studentProfiles,
  onSelectStudentProfile,
  onAddClass,
  onAddSubject,
  onAssignClassAdvisor,
  onAssignSubjectTeacher,
  onAssignStudentToClass,
  onUpdateSyllabusStatus
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'curriculum' | 'approvals' | 'risk_students'>('overview');
  const [filterClass, setFilterClass] = useState<string>('all');

  // Modals state
  const [showAddModal, setShowAddModal] = useState<'class' | 'subject' | 'student_class' | null>(null);
  const [rejectingSubjectId, setRejectingSubjectId] = useState<string | null>(null);
  const [rejectionRemarks, setRejectionRemarks] = useState('');

  // Class form states
  const [classCode, setClassCode] = useState('');
  const [classNameInput, setClassNameInput] = useState('');
  const [classYear, setClassYear] = useState('3');
  const [classSem, setClassSem] = useState('5');
  const [classStudentCount, setClassStudentCount] = useState('40');
  const [classAdvisorId, setClassAdvisorId] = useState('');

  // Subject form states
  const [subjCode, setSubjCode] = useState('');
  const [subjName, setSubjName] = useState('');
  const [subjType, setSubjType] = useState<'theory' | 'lab'>('theory');
  const [subjUnits, setSubjUnits] = useState('5');
  const [subjSemester, setSubjSemester] = useState('5');
  const [subjTeacherId, setSubjTeacherId] = useState('');

  // Student Assignment form states
  const [studentRegisterNos, setStudentRegisterNos] = useState('');
  const [classAssignId, setClassAssignId] = useState('');

  const deptTeachers = users.filter((u) => (u.role === 'teacher' || u.role === 'hod') && u.departmentId === department.id);
  const deptStudents = users.filter((u) => u.role === 'student' && u.departmentId === department.id);
  const atRiskStudents = studentProfiles.filter((s) => s.departmentId === department.id && (s.riskLevel === 'high' || s.riskLevel === 'moderate'));

  // Handler for class creation submission
  const handleCreateClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddClass) {
      const advUser = users.find(u => u.id === classAdvisorId);
      onAddClass({
        code: classCode || `class-${classNameInput.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        name: classNameInput,
        year: Number(classYear) || 1,
        semester: Number(classSem) || 1,
        studentCount: Number(classStudentCount) || 40,
        advisorName: advUser ? advUser.name : 'TBD',
        departmentId: department.id
      });
    }
    setShowAddModal(null);
    setClassCode(''); setClassNameInput(''); setClassYear('3'); setClassSem('5'); setClassStudentCount('40'); setClassAdvisorId('');
  };

  // Handler for subject creation submission
  const handleCreateSubjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddSubject) {
      const teachUser = users.find(u => u.id === subjTeacherId);
      onAddSubject({
        code: subjCode,
        name: subjName,
        type: subjType,
        totalUnits: Number(subjUnits) || 5,
        semester: Number(subjSemester) || 5,
        teacherId: subjTeacherId,
        teacherName: teachUser ? teachUser.name : 'TBD',
        departmentId: department.id
      });
    }
    setShowAddModal(null);
    setSubjCode(''); setSubjName(''); setSubjType('theory'); setSubjUnits('5'); setSubjSemester('5'); setSubjTeacherId('');
  };

  // Handler for student assignment submission
  const handleAssignStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classAssignId) return;

    const regNos = studentRegisterNos.split(/[\s,;\n]+/).map(s => s.trim()).filter(Boolean);
    if (regNos.length === 0) return;

    regNos.forEach(regNo => {
      const matched = users.find(u => u.role === 'student' && (u.username.toLowerCase() === regNo.toLowerCase() || u.id.toLowerCase() === regNo.toLowerCase()));
      if (matched && onAssignStudentToClass) {
        onAssignStudentToClass(matched.id, classAssignId);
      }
    });

    setShowAddModal(null);
    setStudentRegisterNos(''); setClassAssignId('');
  };

  // Handler for syllabus rejection submission
  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateSyllabusStatus && rejectingSubjectId) {
      onUpdateSyllabusStatus(rejectingSubjectId, 'rejected', rejectionRemarks);
    }
    setRejectingSubjectId(null);
    setRejectionRemarks('');
  };

  return (
    <div className="space-y-6">
      
      {/* Department Banner & Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Dept Attendance</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{department.attendanceAvg}%</p>
            <span className="text-xs font-semibold text-amber-600 flex items-center gap-0.5">
              <TrendingDown className="w-3 h-3" /> 1% dip
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Target threshold: 85%</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Curriculum Progress</span>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{department.curriculumAvg}%</p>
            <span className="text-xs font-semibold text-emerald-600">On Track</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Active Syllabus tracks in department</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">CAT Exam Average</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{department.catAvg}%</p>
            <span className="text-xs font-semibold text-slate-500">CAT 1 Results</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Passing criteria: 50% minimum</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Students At Risk</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">{atRiskStudents.length}</p>
            <span className="text-xs font-semibold text-red-600">Intervention needed</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Attendance &lt; 75% or failing CAT</span>
        </div>

      </div>

      {/* Main Tabbed HOD Workspace */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Navigation & Action Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              Department Management Console ({department.name})
            </h2>
            <p className="text-xs text-slate-500">
              Create curriculum classes, assign advisors, manage student enrollments, and review syllabus draft submissions.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAddModal('class')}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Class</span>
            </button>
            <button
              onClick={() => setShowAddModal('subject')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Subject</span>
            </button>
            <button
              onClick={() => {
                setShowAddModal('student_class');
                if (classes.length > 0) setClassAssignId(classes[0].id);
              }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Assign Student</span>
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 flex-wrap">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'overview' ? 'border-blue-600 text-blue-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Subject Progress Tracker
          </button>
          <button
            onClick={() => setActiveTab('classes')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'classes' ? 'border-blue-600 text-blue-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Classes & Students ({classes.length})
          </button>
          <button
            onClick={() => setActiveTab('curriculum')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'curriculum' ? 'border-blue-600 text-blue-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Subject & Staff handles ({subjects.length})
          </button>
          <button
            onClick={() => setActiveTab('approvals')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'approvals' ? 'border-amber-600 text-amber-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Syllabus Approvals
            {subjects.filter(s => s.syllabusStatus === 'pending_approval').length > 0 && (
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-500 text-white rounded-full">
                {subjects.filter(s => s.syllabusStatus === 'pending_approval').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('risk_students')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'risk_students' ? 'border-blue-600 text-blue-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Students at Risk ({atRiskStudents.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          
          {/* OVERVIEW TRACKER TAB */}
          {activeTab === 'overview' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                    <th className="py-3 px-4 font-semibold">Subject Code & Title</th>
                    <th className="py-3 px-4 font-semibold">Faculty Handle</th>
                    <th className="py-3 px-4 font-semibold">Class Assign</th>
                    <th className="py-3 px-4 font-semibold">Curriculum Syllabus Status</th>
                    <th className="py-3 px-4 font-semibold">Progress Completion</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subjects.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono text-indigo-600 font-bold block">{s.code}</span>
                        <span className="font-semibold text-slate-900">{s.name}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{s.teacherName}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">CSE-A</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          s.syllabusStatus === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          s.syllabusStatus === 'pending_approval' ? 'bg-amber-100 text-amber-800' :
                          s.syllabusStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {s.syllabusStatus || 'draft'}
                        </span>
                        {s.syllabusRemarks && s.syllabusStatus === 'rejected' && (
                          <span className="block text-[10px] text-red-500 font-medium mt-1 truncate max-w-xs">Remarks: {s.syllabusRemarks}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {s.completedTopics} / {s.totalTopics || 0} topics ({s.totalTopics ? Math.round((s.completedTopics / s.totalTopics) * 100) : 0}%)
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          s.status === 'on_track' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {s.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CLASSES & STUDENTS TAB */}
          {activeTab === 'classes' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {classes.map((c) => {
                  return (
                    <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-slate-900 text-sm">{c.name}</span>
                          <span className="text-xs bg-slate-200/60 text-slate-700 px-2 py-0.5 rounded font-semibold font-mono">Sem {c.semester}</span>
                        </div>
                        <div className="text-xs text-slate-600 space-y-1">
                          <p>Advisor: <span className="font-semibold text-slate-800">{c.advisorName}</span></p>
                          <p>Strength: <span className="font-semibold text-slate-800">{c.studentCount} students</span></p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col gap-2">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Advisor Allocation</label>
                          <select
                            value={users.find(u => u.name === c.advisorName)?.id || ''}
                            onChange={(e) => {
                              const tId = e.target.value;
                              const teach = deptTeachers.find(u => u.id === tId);
                              if (onAssignClassAdvisor) {
                                onAssignClassAdvisor(c.id, tId, teach ? teach.name : 'TBD');
                              }
                            }}
                            className="w-full text-xs px-2 py-1 border border-slate-300 rounded bg-white text-slate-900 font-semibold"
                          >
                            <option value="">-- Change Advisor --</option>
                            {deptTeachers.map((t) => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </select>
                        </div>
                        <button
                          onClick={() => {
                            setClassAssignId(c.id);
                            if (deptStudents.length > 0) setStudentAssignId(deptStudents[0].id);
                            setShowAddModal('student_class');
                          }}
                          className="w-full text-center py-1 text-[11px] font-semibold text-blue-600 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
                        >
                          + Assign Students to Class
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CURRICULUM SUBJECTS & STAFF HANDLES TAB */}
          {activeTab === 'curriculum' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {subjects.map((subj) => (
                <div key={subj.id} className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold text-indigo-600">{subj.code}</span>
                      <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded uppercase font-mono">{subj.type}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs mt-1 truncate">{subj.name}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Semester {subj.semester} • Units: {subj.totalUnits}</p>

                    <div className="mt-3 p-2 bg-slate-50 rounded border border-slate-100 flex items-center justify-between">
                      <div className="text-[10px] text-slate-600">
                        <span className="block font-bold text-slate-400 uppercase text-[8px]">Subject Teacher</span>
                        <span className="font-semibold text-slate-700">{subj.teacherName}</span>
                      </div>
                      <select
                        value={subj.teacherId || ''}
                        onChange={(e) => {
                          const tId = e.target.value;
                          const teach = deptTeachers.find(u => u.id === tId);
                          if (onAssignSubjectTeacher) {
                            onAssignSubjectTeacher(subj.id, tId, teach ? teach.name : 'TBD');
                          }
                        }}
                        className="text-[10px] px-2 py-0.5 border border-slate-300 rounded bg-white max-w-[120px] text-slate-900 font-semibold"
                      >
                        <option value="">-- Change --</option>
                        {deptTeachers.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SYLLABUS APPROVALS TAB */}
          {activeTab === 'approvals' && (
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900">
                <div className="flex items-center gap-2 font-bold text-indigo-950 mb-1">
                  <Inbox className="w-4 h-4 text-indigo-600" />
                  <span>Syllabus Approval Pending Queue</span>
                </div>
                <p>
                  Review and sign off on curricula syllabus mapped out unit-by-unit by department faculty. You can review unit structures and approve them or reject them back to the faculty with remarks.
                </p>
              </div>

              {subjects.filter(s => s.syllabusStatus === 'pending_approval').length === 0 ? (
                <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                  <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-semibold">No pending syllabus approval requests in the queue.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {subjects.filter(s => s.syllabusStatus === 'pending_approval').map((subj) => (
                    <div key={subj.id} className="p-5 border border-slate-200 rounded-xl bg-white shadow-xs">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3 mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{subj.code}</span>
                            <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">Pending HOD Review</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm mt-1.5">{subj.name}</h4>
                          <p className="text-xs text-slate-500">Proposed by Faculty: <span className="font-semibold text-slate-700">{subj.teacherName}</span> • Total Units: {subj.totalUnits}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              if (onUpdateSyllabusStatus) {
                                onUpdateSyllabusStatus(subj.id, 'approved');
                              }
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve Syllabus</span>
                          </button>
                          <button
                            onClick={() => {
                              setRejectingSubjectId(subj.id);
                            }}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject with Remarks</span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <h5 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2">Syllabus Curriculum Units Structure</h5>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1 text-slate-600">
                          <p className="italic">Faculty has mapped out a syllabus outline. Once approved, the faculty can log daily sessions and mark topics as completed.</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STUDENTS AT RISK TAB */}
          {activeTab === 'risk_students' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                <span><strong>HOD Intervention Protocol:</strong> Click on any student profile below to inspect attendance history, CAT score trend, lab submissions, and issue counseling notices.</span>
                <button
                  onClick={() => exportToCSV('department_at_risk_students.csv', atRiskStudents)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-[10px] uppercase tracking-wider shrink-0 flex items-center gap-1 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {atRiskStudents.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">No at-risk students found in this department.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {atRiskStudents.map((st) => (
                    <div
                      key={st.id}
                      onClick={() => onSelectStudentProfile(st.id)}
                      className="p-4 rounded-xl border border-red-200 bg-red-50/20 hover:border-red-300 hover:shadow-xs transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-500 font-semibold">{st.registerNo}</span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-red-100 text-red-800">
                            {st.riskLevel} Risk
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm">{st.name}</h4>
                      <p className="text-xs text-slate-600 mt-0.5">{st.className} ({st.departmentName})</p>

                      <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-200 text-center text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Attendance</span>
                          <span className={`font-bold ${st.overallAttendance < 75 ? 'text-red-600' : 'text-slate-800'}`}>
                            {st.overallAttendance}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">CAT Avg</span>
                          <span className={`font-bold ${st.catAverage < 50 ? 'text-red-600' : 'text-slate-800'}`}>
                            {st.catAverage}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Lab Score</span>
                          <span className="font-bold text-slate-800">{st.labPerformance}%</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Work Done</span>
                          <span className="font-bold text-slate-800">{st.assignmentCompletionRate}%</span>
                        </div>
                      </div>

                      {st.riskReason && (
                        <p className="text-[11px] text-red-700 bg-red-100/60 p-2 rounded-md mt-3 font-medium">
                          ⚠️ {st.riskReason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* CREATE CLASS MODAL */}
      {showAddModal === 'class' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-600" />
                Create Academic Class
              </h3>
              <button onClick={() => setShowAddModal(null)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateClassSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Class Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CSE-B"
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Class Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. III CSE-B"
                  value={classNameInput}
                  onChange={(e) => setClassNameInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Year Level</label>
                  <input
                    type="number"
                    required
                    min={1} max={4}
                    value={classYear}
                    onChange={(e) => setClassYear(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Active Semester</label>
                  <input
                    type="number"
                    required
                    min={1} max={8}
                    value={classSem}
                    onChange={(e) => setClassSem(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Class Advisor</label>
                <select
                  required
                  value={classAdvisorId}
                  onChange={(e) => setClassAdvisorId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-semibold"
                >
                  <option value="">-- Select Faculty Advisor --</option>
                  {deptTeachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.title})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(null)} className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">Save Class</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE SUBJECT MODAL */}
      {showAddModal === 'subject' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-emerald-600" />
                Create Course Subject
              </h3>
              <button onClick={() => setShowAddModal(null)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateSubjectSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS504"
                  value={subjCode}
                  onChange={(e) => setSubjCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Engineering"
                  value={subjName}
                  onChange={(e) => setSubjName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={subjType}
                    onChange={(e) => setSubjType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="theory">Theory</option>
                    <option value="lab">Laboratory</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Syllabus Units</label>
                  <input
                    type="number"
                    required
                    min={1} max={10}
                    value={subjUnits}
                    onChange={(e) => setSubjUnits(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Semester</label>
                  <input
                    type="number"
                    required
                    min={1} max={8}
                    value={subjSemester}
                    onChange={(e) => setSubjSemester(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assigned Subject Teacher</label>
                <select
                  required
                  value={subjTeacherId}
                  onChange={(e) => setSubjTeacherId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-semibold"
                >
                  <option value="">-- Choose Faculty Handle --</option>
                  {deptTeachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.title})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(null)} className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700">Save Course</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN STUDENT TO CLASS MODAL */}
      {showAddModal === 'student_class' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                Assign Student to Class
              </h3>
              <button onClick={() => setShowAddModal(null)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleAssignStudentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Enter Student User IDs / Register Numbers (Bulk Support)</label>
                <textarea
                  required
                  rows={4}
                  placeholder="e.g. arun, 23CS101&#10;Or arun, 23CS101, 23CS102 (comma, space, or newline separated)"
                  value={studentRegisterNos}
                  onChange={(e) => setStudentRegisterNos(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Available students in your department directory: {deptStudents.map(s => s.username).join(', ')}
                </span>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Class Session</label>
                <select
                  required
                  value={classAssignId}
                  onChange={(e) => setClassAssignId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-semibold"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} (Sem {c.semester})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(null)} className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">Assign Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SYLLABUS REJECTION REMARKS MODAL */}
      {rejectingSubjectId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Reject Syllabus Draft
              </h3>
              <button onClick={() => setRejectingSubjectId(null)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rejection Remarks / Action Items</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Provide feedback on why the syllabus was rejected (e.g. Unit 3 has too many hours, add more details on topic 4)..."
                  value={rejectionRemarks}
                  onChange={(e) => setRejectionRemarks(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setRejectingSubjectId(null)} className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700">Reject Syllabus</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
