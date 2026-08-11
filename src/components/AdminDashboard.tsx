import React, { useState } from 'react';
import {
  Users,
  Building2,
  BookOpen,
  UserPlus,
  Plus,
  Shield,
  Search,
  CheckCircle2,
  ListFilter,
  FileSpreadsheet,
  Activity,
  Settings
} from 'lucide-react';
import { User, Department, ClassEntity, Subject, SystemStats, AuditLog, AcademicCalendar } from '../types';
import { Calendar, CalendarDays, Check, GraduationCap } from 'lucide-react';

interface AdminDashboardProps {
  users: User[];
  departments: Department[];
  stats: SystemStats;
  auditLogs: AuditLog[];
  academicCalendar?: AcademicCalendar;
  onAddUser: (user: Partial<User>) => void;
  onAddDepartment: (dept: Partial<Department>) => void;
  onAssignHod?: (deptId: string, hodUserId: string, hodName?: string) => void;
  onAssignFacultyDept?: (teacherUserId: string, deptId: string, deptName: string) => void;
  onUpdateAcademicCalendar?: (calData: Partial<AcademicCalendar>) => void;
  onOpenAuditLogs: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  users,
  departments,
  stats,
  auditLogs,
  academicCalendar,
  onAddUser,
  onAddDepartment,
  onAssignHod,
  onAssignFacultyDept,
  onUpdateAcademicCalendar,
  onUpdateDepartmentCustomization,
  onOpenAuditLogs
}) => {

  
  // Academic Session local edit state
  const [calYear, setCalYear] = useState(academicCalendar?.academicYear || '2026–2027');
  const [calTermType, setCalTermType] = useState<'Odd Semester' | 'Even Semester'>(academicCalendar?.termType || 'Odd Semester');
  const [calSem, setCalSem] = useState(academicCalendar?.currentSemester || 'Odd Term (Sem 1, 3, 5, 7)');
  const [calStart, setCalStart] = useState(academicCalendar?.startDate || '2026-07-01');
  const [calEnd, setCalEnd] = useState(academicCalendar?.endDate || '2026-11-30');
  const [calDays, setCalDays] = useState(academicCalendar?.workingDays || 110);
  const [calHolidays, setCalHolidays] = useState(academicCalendar?.holidaysCount || 14);
  const [calExam, setCalExam] = useState(academicCalendar?.examPeriod || 'Nov 15 - Nov 28, 2026');
  const [calStatus, setCalStatus] = useState<'Active' | 'Closed' | 'Upcoming'>(academicCalendar?.sessionStatus || 'Active');
  
  const defaultBatches = [
    { yearLevel: 1, yearLabel: '1st Year', batchName: 'Batch 2026–2030', activeSemester: 'Semester 1', activeClassesCount: 8, enrolledStudentsCount: 640 },
    { yearLevel: 2, yearLabel: '2nd Year', batchName: 'Batch 2025–2029', activeSemester: 'Semester 3', activeClassesCount: 8, enrolledStudentsCount: 620 },
    { yearLevel: 3, yearLabel: '3rd Year', batchName: 'Batch 2024–2028', activeSemester: 'Semester 5', activeClassesCount: 8, enrolledStudentsCount: 600 },
    { yearLevel: 4, yearLabel: '4th Year (Final Year)', batchName: 'Batch 2023–2027', activeSemester: 'Semester 7', activeClassesCount: 8, enrolledStudentsCount: 590 }
  ];
  const [batchConfigs, setBatchConfigs] = useState(academicCalendar?.batchConfigs && academicCalendar.batchConfigs.length > 0 ? academicCalendar.batchConfigs : defaultBatches);

  const [sessionSavedNotice, setSessionSavedNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'session' | 'users' | 'departments' | 'faculty_dept'>('session');
  

  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState<'user' | 'department'>('user');

  // Class form states
  const [classCode, setClassCode] = useState('');
  const [classDeptId, setClassDeptId] = useState('dept-cse');
  const [classYear, setClassYear] = useState('3');
  const [classSem, setClassSem] = useState('5');
  const [classStudentCount, setClassStudentCount] = useState('40');
  const [classAdvisor, setClassAdvisor] = useState('Prof. Raj Kumar');
  const [classNameInput, setClassNameInput] = useState('');

  // Assignment Modal State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignType, setAssignType] = useState<'hod' | 'advisor' | 'subject_teacher'>('hod');
  const [targetEntityId, setTargetEntityId] = useState('');
  const [targetStaffId, setTargetStaffId] = useState('');

  // Form states
  const [userName, setUserName] = useState('');
  const [userUsername, setUserUsername] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userMustChangePassword, setUserMustChangePassword] = useState(true);
  const [userRole, setUserRole] = useState<'teacher' | 'student' | 'hod' | 'admin'>('teacher');
  const [userDept, setUserDept] = useState('dept-cse');

  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [deptHod, setDeptHod] = useState('');
  const [deptProgramType, setDeptProgramType] = useState('B.E.');
  const [deptIntakeCapacity, setDeptIntakeCapacity] = useState('60');
  const [deptAccentColor, setDeptAccentColor] = useState('#6366f1');

  // Edit Department states
  const [selectedEditDept, setSelectedEditDept] = useState<Department | null>(null);
  const [showEditDeptModal, setShowEditDeptModal] = useState(false);
  const [editDeptCode, setEditDeptCode] = useState('');
  const [editDeptName, setEditDeptName] = useState('');
  const [editDeptProgramType, setEditDeptProgramType] = useState('B.E.');
  const [editDeptIntakeCapacity, setEditDeptIntakeCapacity] = useState('60');
  const [editDeptAccentColor, setEditDeptAccentColor] = useState('#6366f1');

  const [subjCode, setSubjCode] = useState('');
  const [subjName, setSubjName] = useState('');
  const [subjType, setSubjType] = useState<'theory' | 'lab'>('theory');

  // Password reset state feedback
  const [resetFeedback, setResetFeedback] = useState<string | null>(null);

  const handleGeneratePassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let pass = 'Pass_';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setUserPassword(pass);
  };

  const handleResetUserPassword = async (targetUser: User) => {
    const newTemp = prompt(
      `Reset initial password for ${targetUser.name} (${targetUser.username}):\nEnter new temporary password:`,
      'welcome123'
    );
    if (!newTemp) return;

    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: targetUser.id,
          newPassword: newTemp,
          adminName: 'Sarah Jenkins'
        })
      });

      if (res.ok) {
        setResetFeedback(`Password for ${targetUser.name} reset to "${newTemp}". First-login password change flag activated!`);
        setTimeout(() => setResetFeedback(null), 5000);
      } else {
        targetUser.password = newTemp;
        targetUser.mustChangePassword = true;
        setResetFeedback(`Password for ${targetUser.name} reset to "${newTemp}".`);
        setTimeout(() => setResetFeedback(null), 5000);
      }
    } catch (e) {
      targetUser.password = newTemp;
      targetUser.mustChangePassword = true;
      setResetFeedback(`Password for ${targetUser.name} reset to "${newTemp}".`);
      setTimeout(() => setResetFeedback(null), 5000);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addType === 'user') {
      const uname = userUsername.trim() || userName.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const pass = userPassword.trim() || 'welcome123';
      onAddUser({
        username: uname,
        password: pass,
        mustChangePassword: userMustChangePassword,
        name: userName,
        email: userEmail,
        role: userRole,
        departmentId: userDept,
        title: userRole === 'teacher' ? 'Associate Professor' : userRole === 'hod' ? 'Head of Department' : userRole === 'admin' ? 'System Administrator' : 'Undergraduate Student'
      });
      setResetFeedback(`Provisioned user "${userName}" (User ID: ${uname}, Temp Pass: "${pass}").`);
      setTimeout(() => setResetFeedback(null), 6000);
    } else if (addType === 'department') {
      onAddDepartment({
        code: deptCode,
        name: deptName,
        hodName: deptHod || 'TBD',
        programType: deptProgramType,
        studentCapacity: Number(deptIntakeCapacity) || 60,
        accentColor: deptAccentColor
      });
    }
    setShowAddModal(false);
    setUserName(''); setUserUsername(''); setUserEmail(''); setUserPassword(''); setDeptCode(''); setDeptName(''); setDeptHod('');
    setDeptProgramType('B.E.'); setDeptIntakeCapacity('60'); setDeptAccentColor('#6366f1');
  };

  return (
    <div className="space-y-6">
      
      {/* Password reset feedback banner */}
      {resetFeedback && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center justify-between shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-semibold">{resetFeedback}</span>
          </div>
          <button onClick={() => setResetFeedback(null)} className="text-blue-500 hover:text-blue-700 text-xs font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Top System Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Students</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.totalStudents.toLocaleString()}</p>
          <span className="text-[11px] text-emerald-600 font-medium">Active Enrolled</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Faculty Teachers</span>
            <UserPlus className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.totalTeachers}</p>
          <span className="text-[11px] text-slate-500">Across 4 Depts</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Departments</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{departments.length}</p>
          <span className="text-[11px] text-slate-500">CSE, ECE, MECH, CIVIL</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Classes</span>
            <BookOpen className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.totalClasses}</p>
          <span className="text-[11px] text-slate-500">Semester 5</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Subjects</span>
            <FileSpreadsheet className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.totalSubjects}</p>
          <span className="text-[11px] text-slate-500">Curriculum Mapped</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Attendance Rate</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.overallAttendance}%</p>
          <span className="text-[11px] text-emerald-600 font-medium">Institutional Avg</span>
        </div>
      </div>

      {/* Main Admin Tabbed Workspace */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Header Navigation & Action Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Academic Environment & Directory Controls
            </h2>
            <p className="text-xs text-slate-500">
              Provision users, define semester structures, assign teaching duties, and inspect system audit trails.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="admin-assign-btn"
              onClick={() => {
                setAssignType('hod');
                setTargetEntityId(departments[0]?.id || '');
                setTargetStaffId(users.find((u) => u.role === 'teacher' || u.role === 'hod')?.id || '');
                setShowAssignModal(true);
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Assign HOD</span>
            </button>
            <button
              id="admin-assign-faculty-btn"
              onClick={() => {
                setAssignType('faculty_dept');
                setTargetEntityId(users.filter(u => u.role === 'teacher' || u.role === 'hod')[0]?.id || '');
                setTargetStaffId(departments[0]?.id || '');
                setShowAssignModal(true);
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Assign Faculty to Dept</span>
            </button>
            <button
              id="admin-add-user-btn"
              onClick={() => { setAddType('user'); setShowAddModal(true); }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add User</span>
            </button>
            <button
              id="admin-add-dept-btn"
              onClick={() => { setAddType('department'); setShowAddModal(true); }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Department</span>
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 flex-wrap">
          <button
            onClick={() => setActiveTab('session')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'session' ? 'border-blue-600 text-blue-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
            <span>Academic Session & Calendar</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'users' ? 'border-blue-600 text-blue-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            System Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('departments')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'departments' ? 'border-blue-600 text-blue-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Departments ({departments.length})
          </button>
          <button
            onClick={() => setActiveTab('faculty_dept')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'faculty_dept' ? 'border-indigo-600 text-indigo-600 bg-white font-bold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5 text-indigo-600" />
            <span>Faculty Department Allocation</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          
          {/* Academic Session & Calendar Tab */}
          {activeTab === 'session' && (
            <div className="space-y-6">
              
              {/* Session Overview Card */}
              <div className="p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-xl shadow-md">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-500/30 text-blue-200 border border-blue-400/30 rounded">
                      Institution-Wide Multi-Year Governance
                    </span>
                    <h3 className="text-xl font-bold mt-2 flex items-center gap-2">
                      <Calendar className="w-6 h-6 text-blue-400" />
                      Academic Session {calYear} ({calTermType})
                    </h3>
                    <p className="text-xs text-blue-200/80 mt-1 max-w-2xl">
                      In a college, all 4 academic years (1st Year to 4th/Final Year) run simultaneously during the active session. 
                      Admin configures the overarching session dates, working days, term type (Odd vs. Even semesters), and individual batch semesters.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const newTerm = calTermType === 'Odd Semester' ? 'Even Semester' : 'Odd Semester';
                        setCalTermType(newTerm);
                        setCalSem(newTerm === 'Odd Semester' ? 'Odd Term (Sem 1, 3, 5, 7)' : 'Even Term (Sem 2, 4, 6, 8)');
                        setBatchConfigs([
                          { yearLevel: 1, yearLabel: '1st Year', batchName: 'Batch 2026–2030', activeSemester: newTerm === 'Odd Semester' ? 'Semester 1' : 'Semester 2', activeClassesCount: 8, enrolledStudentsCount: 640 },
                          { yearLevel: 2, yearLabel: '2nd Year', batchName: 'Batch 2025–2029', activeSemester: newTerm === 'Odd Semester' ? 'Semester 3' : 'Semester 4', activeClassesCount: 8, enrolledStudentsCount: 620 },
                          { yearLevel: 3, yearLabel: '3rd Year', batchName: 'Batch 2024–2028', activeSemester: newTerm === 'Odd Semester' ? 'Semester 5' : 'Semester 6', activeClassesCount: 8, enrolledStudentsCount: 600 },
                          { yearLevel: 4, yearLabel: '4th Year (Final Year)', batchName: 'Batch 2023–2027', activeSemester: newTerm === 'Odd Semester' ? 'Semester 7' : 'Semester 8', activeClassesCount: 8, enrolledStudentsCount: 590 }
                        ]);
                      }}
                      className="px-3 py-1.5 bg-blue-500/30 hover:bg-blue-500/50 text-white rounded-lg text-xs font-semibold border border-blue-400/40 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Switch to {calTermType === 'Odd Semester' ? 'Even Semester Term' : 'Odd Semester Term'}</span>
                    </button>

                    <div className="text-right bg-white/10 p-2.5 rounded-lg border border-white/10">
                      <span className="text-[10px] text-blue-200 uppercase block font-bold">Session Status</span>
                      <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${calStatus === 'Active' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                        ● {calStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {sessionSavedNotice && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">{sessionSavedNotice}</span>
                </div>
              )}

              {/* Multi-Year Concurrent Batches Overview Grid */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                    Concurrent Active Student Batches (1st Year to 4th / Final Year)
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium">All 4 Years Active Simultaneously in {calYear}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {batchConfigs.map((batch, index) => (
                    <div key={batch.yearLevel} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold text-[10px] rounded uppercase border border-blue-200">
                          {batch.yearLabel}
                        </span>
                        <span className="text-[11px] text-slate-500 font-semibold">{batch.batchName}</span>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                          Active Semester
                        </label>
                        <select
                          value={batch.activeSemester}
                          onChange={(e) => {
                            const updated = [...batchConfigs];
                            updated[index].activeSemester = e.target.value;
                            setBatchConfigs(updated);
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 bg-slate-50"
                        >
                          <option value="Semester 1">Semester 1 (1st Yr Odd)</option>
                          <option value="Semester 2">Semester 2 (1st Yr Even)</option>
                          <option value="Semester 3">Semester 3 (2nd Yr Odd)</option>
                          <option value="Semester 4">Semester 4 (2nd Yr Even)</option>
                          <option value="Semester 5">Semester 5 (3rd Yr Odd)</option>
                          <option value="Semester 6">Semester 6 (3rd Yr Even)</option>
                          <option value="Semester 7">Semester 7 (Final Yr Odd)</option>
                          <option value="Semester 8">Semester 8 (Final Yr Even)</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-100">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Class Sections</span>
                          <span className="font-bold text-slate-800">{batch.activeClassesCount} Classes</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Enrolled</span>
                          <span className="font-bold text-slate-800">{batch.enrolledStudentsCount} Students</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Controls to Manage Academic Calendar */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
                <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-blue-600" />
                  Configure Academic Session Parameters
                </h4>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (onUpdateAcademicCalendar) {
                      onUpdateAcademicCalendar({
                        academicYear: calYear,
                        termType: calTermType,
                        currentSemester: calSem,
                        startDate: calStart,
                        endDate: calEnd,
                        workingDays: Number(calDays),
                        holidaysCount: Number(calHolidays),
                        examPeriod: calExam,
                        sessionStatus: calStatus,
                        batchConfigs
                      });
                    }
                    setSessionSavedNotice(`Academic session updated to ${calYear} (${calTermType}) for 1st–4th Year Batches with Status: ${calStatus}.`);
                    setTimeout(() => setSessionSavedNotice(null), 5000);
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Academic Year</label>
                      <input
                        type="text"
                        value={calYear}
                        onChange={(e) => setCalYear(e.target.value)}
                        placeholder="e.g. 2026–2027"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Current Active Term Cycle</label>
                      <select
                        value={calTermType}
                        onChange={(e) => {
                          const val = e.target.value as 'Odd Semester' | 'Even Semester';
                          setCalTermType(val);
                          setCalSem(val === 'Odd Semester' ? 'Odd Term (Sem 1, 3, 5, 7)' : 'Even Term (Sem 2, 4, 6, 8)');
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white"
                      >
                        <option value="Odd Semester">Odd Semesters (Sem 1, 3, 5, 7 - Jul to Nov)</option>
                        <option value="Even Semester">Even Semesters (Sem 2, 4, 6, 8 - Dec to May)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Session Lifecycle Status</label>
                      <select
                        value={calStatus}
                        onChange={(e) => setCalStatus(e.target.value as any)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-blue-700 bg-blue-50/50"
                      >
                        <option value="Active">🟢 Active (Daily Operations Live)</option>
                        <option value="Closed">🔴 Closed / Archived</option>
                        <option value="Upcoming">🟡 Upcoming / Planning Phase</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Semester Start Date</label>
                      <input
                        type="date"
                        value={calStart}
                        onChange={(e) => setCalStart(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Semester End Date</label>
                      <input
                        type="date"
                        value={calEnd}
                        onChange={(e) => setCalEnd(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Total Working Days</label>
                      <input
                        type="number"
                        value={calDays}
                        onChange={(e) => setCalDays(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Official Holidays</label>
                      <input
                        type="number"
                        value={calHolidays}
                        onChange={(e) => setCalHolidays(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Continuous Assessment Exam Window</label>
                    <input
                      type="text"
                      value={calExam}
                      onChange={(e) => setCalExam(e.target.value)}
                      placeholder="e.g. Nov 15 - Nov 28, 2026"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 text-[11px] leading-relaxed">
                    💡 <strong>Real-World College Governance:</strong> In higher education, an academic year (e.g. 2026–2027) encompasses all student batches from 1st Year (BE Batch 2026-30) up to 4th Year (BE Batch 2023-27). Saving this updates the calendar across all HODs, Class Advisors, and Subject Teachers.
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save & Activate Multi-Year Academic Session</span>
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}
          {activeTab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                    <th className="py-3 px-4 font-semibold">User Profile</th>
                    <th className="py-3 px-4 font-semibold">User ID (Login)</th>
                    <th className="py-3 px-4 font-semibold">RBAC Role</th>
                    <th className="py-3 px-4 font-semibold">Department / Class</th>
                    <th className="py-3 px-4 font-semibold">Initial Login Security Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                          <div>
                            <span className="font-semibold text-slate-900 block">{u.name}</span>
                            <span className="text-[11px] text-slate-500">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {u.username || u.id}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {u.departmentName || u.className || 'Institution-wide'}
                      </td>
                      <td className="py-3 px-4">
                        {u.mustChangePassword ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 text-[10px] font-bold">
                            ⚠️ Pending First Login Change
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Password Active
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleResetUserPassword(u)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-[11px] font-semibold transition-colors"
                        >
                          Reset Password
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'departments' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departments.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-xl border transition-all flex flex-col justify-between"
                  style={{
                    backgroundColor: `${d.accentColor || '#6366f1'}05`,
                    borderColor: `${d.accentColor || '#6366f1'}25`
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: `${d.accentColor || '#6366f1'}15`,
                          color: d.accentColor || '#6366f1',
                          border: `1px solid ${d.accentColor || '#6366f1'}35`
                        }}
                      >
                        {d.code}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-600 font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                          HOD: {d.hodName}
                        </span>
                        <button
                          onClick={() => {
                            setAssignType('hod');
                            setTargetEntityId(d.id);
                            setTargetStaffId(users.find((u) => u.name === d.hodName)?.id || users[0].id);
                            setShowAssignModal(true);
                          }}
                          className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded transition-colors"
                        >
                          Change HOD
                        </button>
                        <button
                          onClick={() => {
                            setSelectedEditDept(d);
                            setEditDeptCode(d.code);
                            setEditDeptName(d.name);
                            setEditDeptProgramType(d.programType || 'B.E.');
                            setEditDeptIntakeCapacity(String(d.studentCapacity || 60));
                            setEditDeptAccentColor(d.accentColor || '#6366f1');
                            setShowEditDeptModal(true);
                          }}
                          className="text-[10px] font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors"
                        >
                          Customize
                        </button>
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm">{d.name}</h3>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {d.programType && (
                        <span className="text-[9px] bg-white border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                          {d.programType} Program
                        </span>
                      )}
                      {d.studentCapacity && (
                        <span className="text-[9px] bg-white border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                          Intake Cap: {d.studentCapacity}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-200 text-center">
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">Students</span>
                      <span className="font-bold text-slate-800 text-xs">{d.studentCount}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">Attendance</span>
                      <span className="font-bold text-slate-800 text-xs">{d.attendanceAvg}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">Curriculum</span>
                      <span className="font-bold text-slate-800 text-xs">{d.curriculumAvg}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">CAT Avg</span>
                      <span className="font-bold text-slate-800 text-xs">{d.catAvg}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'faculty_dept' && (
            <div className="space-y-6">
              
              {/* Top Banner */}
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-indigo-950 text-sm">Faculty Department Allocation Center</h4>
                  <p className="text-xs text-indigo-700 mt-0.5">
                    Assign and reassign faculty members to academic departments.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setAssignType('faculty_dept');
                    setTargetEntityId(users.filter(u => u.role === 'teacher' || u.role === 'hod')[0]?.id || '');
                    setTargetStaffId(departments[0]?.id || '');
                    setShowAssignModal(true);
                  }}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Assign Faculty to Dept</span>
                </button>
              </div>

              {/* Department Head (HOD) Allocations */}
              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  Department Head (HOD) Allocations
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {departments.map((d) => (
                    <div key={d.id} className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded">
                          {d.code}
                        </span>
                        <div className="font-bold text-slate-900 text-xs mt-1.5">{d.name}</div>
                        <div className="text-xs text-slate-600 font-semibold mt-2">
                          HOD: <span className="text-indigo-700">{d.hodName}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setAssignType('hod');
                          setTargetEntityId(d.id);
                          setTargetStaffId(users.find((u) => u.name === d.hodName)?.id || users[0].id);
                          setShowAssignModal(true);
                        }}
                        className="mt-3 w-full py-1 text-center bg-slate-100 hover:bg-indigo-50 text-indigo-700 rounded text-[11px] font-semibold border border-slate-200 transition-colors"
                      >
                        Reassign HOD
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Faculty Department Assignments */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-600" />
                  Faculty Department Allocations
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {users.filter((u) => u.role === 'teacher' || u.role === 'hod').map((u) => (
                    <div key={u.id} className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-xs">{u.name}</span>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">{u.title}</span>
                        </div>
                        <div className="text-xs text-slate-600 font-semibold mt-2">
                          Department: <span className="text-emerald-700 font-bold">{u.departmentName || 'Not Assigned / General'}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setAssignType('faculty_dept');
                          setTargetEntityId(u.id); // target user id
                          setTargetStaffId(u.departmentId || departments[0]?.id || ''); // target dept id
                          setShowAssignModal(true);
                        }}
                        className="mt-3 w-full py-1 text-center bg-slate-100 hover:bg-emerald-50 text-emerald-700 rounded text-[11px] font-semibold border border-slate-200 transition-colors"
                      >
                        Assign Department
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

      </div>

      {/* Creation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Provision New {addType.toUpperCase()} Record
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              {addType === 'user' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Ramesh Kumar"
                      value={userName}
                      onChange={(e) => {
                        setUserName(e.target.value);
                        if (!userUsername) {
                          setUserUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_'));
                        }
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      User ID (Login Username)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ramesh_k, teacher_22"
                      value={userUsername}
                      onChange={(e) => setUserUsername(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="ramesh@institution.edu"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Initial Password</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Initial password"
                        value={userPassword}
                        onChange={(e) => setUserPassword(e.target.value)}
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-slate-50"
                      />
                      <button
                        type="button"
                        onClick={handleGeneratePassword}
                        className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg font-semibold text-[11px] text-slate-700 shrink-0"
                      >
                        Auto Pass
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">System Role</label>
                    <select
                      value={userRole}
                      onChange={(e) => setUserRole(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    >
                      <option value="teacher">Teacher / Faculty</option>
                      <option value="student">Student</option>
                      <option value="hod">HOD (Head of Department)</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                  <div className="pt-1 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="must-change-pass-cb"
                      checked={userMustChangePassword}
                      onChange={(e) => setUserMustChangePassword(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300"
                    />
                    <label htmlFor="must-change-pass-cb" className="text-xs text-slate-700 font-medium">
                      Require password change on initial login
                    </label>
                  </div>
                </>
              )}

              {addType === 'department' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Dept Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AI-DS"
                      value={deptCode}
                      onChange={(e) => setDeptCode(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Department Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Artificial Intelligence & Data Science"
                      value={deptName}
                      onChange={(e) => setDeptName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Program Type</label>
                      <select
                        value={deptProgramType}
                        onChange={(e) => setDeptProgramType(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold text-slate-800"
                      >
                        <option value="B.E.">B.E.</option>
                        <option value="B.Tech">B.Tech</option>
                        <option value="M.E.">M.E.</option>
                        <option value="M.Tech">M.Tech</option>
                        <option value="Ph.D.">Ph.D.</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Intake Capacity</label>
                      <input
                        type="number"
                        min={10} max={300}
                        value={deptIntakeCapacity}
                        onChange={(e) => setDeptIntakeCapacity(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold text-slate-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Accent Theme Color</label>
                    <select
                      value={deptAccentColor}
                      onChange={(e) => setDeptAccentColor(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold text-slate-800"
                    >
                      <option value="#6366f1">Indigo (Default)</option>
                      <option value="#10b981">Emerald (Green)</option>
                      <option value="#3b82f6">Blue</option>
                      <option value="#f59e0b">Amber (Orange)</option>
                      <option value="#ec4899">Pink</option>
                      <option value="#8b5cf6">Purple</option>
                    </select>
                  </div>
                </>
              )}



              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
                >
                  Save & Provision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff & Duty Assignment Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                Staff & Duty Allocation
              </h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (assignType === 'hod' && onAssignHod) {
                  const selectedStaff = users.find((u) => u.id === targetStaffId);
                  const staffName = selectedStaff ? selectedStaff.name : 'TBD';
                  onAssignHod(targetEntityId, targetStaffId, staffName);
                } else if (assignType === 'faculty_dept' && onAssignFacultyDept) {
                  const dept = departments.find(d => d.id === targetStaffId);
                  onAssignFacultyDept(targetEntityId, targetStaffId, dept ? dept.name : 'CSE');
                }
                setShowAssignModal(false);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Allocation Duty Category</label>
                <select
                  value={assignType}
                  onChange={(e) => {
                    const newType = e.target.value as 'hod' | 'faculty_dept';
                    setAssignType(newType as any);
                    if (newType === 'hod') {
                      setTargetEntityId(departments[0]?.id || '');
                      setTargetStaffId(users.filter(u => u.role === 'teacher' || u.role === 'hod')[0]?.id || '');
                    }
                    if (newType === 'faculty_dept') {
                      setTargetEntityId(users.filter(u => u.role === 'teacher' || u.role === 'hod')[0]?.id || '');
                      setTargetStaffId(departments[0]?.id || '');
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold bg-slate-50 text-slate-800"
                >
                  <option value="hod">Department Head (HOD)</option>
                  <option value="faculty_dept">Faculty Department Assignment</option>
                </select>
              </div>

              {assignType === 'hod' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Select Department</label>
                    <select
                      value={targetEntityId}
                      onChange={(e) => setTargetEntityId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.code} - {d.name} (Current HOD: {d.hodName})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Select HOD Faculty Member</label>
                    <select
                      value={targetStaffId}
                      onChange={(e) => setTargetStaffId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-indigo-50/50"
                    >
                      <option value="">-- Choose HOD --</option>
                      {users.filter(u => u.role === 'teacher' || u.role === 'hod').map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.title})</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {assignType === 'faculty_dept' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Select Faculty Member</label>
                    <select
                      value={targetEntityId}
                      onChange={(e) => setTargetEntityId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-indigo-50/50"
                    >
                      <option value="">-- Choose Faculty --</option>
                      {users.filter(u => u.role === 'teacher' || u.role === 'hod').map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.title})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Select Department</label>
                    <select
                      value={targetStaffId}
                      onChange={(e) => setTargetStaffId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-800">
                ⚡ <strong>RBAC Audit Trail Notice:</strong> Reallocating staff duties will update institution directories and generate a timestamped audit record for compliance tracking.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Save Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT/CUSTOMIZE DEPARTMENT MODAL */}
      {showEditDeptModal && selectedEditDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-600" />
                Customize Department: {selectedEditDept.name}
              </h3>
              <button
                onClick={() => {
                  setShowEditDeptModal(false);
                  setSelectedEditDept(null);
                }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (onUpdateDepartmentCustomization) {
                  onUpdateDepartmentCustomization(selectedEditDept.id, {
                    code: editDeptCode,
                    name: editDeptName,
                    programType: editDeptProgramType,
                    studentCapacity: Number(editDeptIntakeCapacity) || 60,
                    accentColor: editDeptAccentColor
                  });
                }
                setShowEditDeptModal(false);
                setSelectedEditDept(null);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dept Code</label>
                <input
                  type="text"
                  required
                  value={editDeptCode}
                  onChange={(e) => setEditDeptCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department Name</label>
                <input
                  type="text"
                  required
                  value={editDeptName}
                  onChange={(e) => setEditDeptName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Program Type</label>
                  <select
                    value={editDeptProgramType}
                    onChange={(e) => setEditDeptProgramType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold text-slate-800"
                  >
                    <option value="B.E.">B.E.</option>
                    <option value="B.Tech">B.Tech</option>
                    <option value="M.E.">M.E.</option>
                    <option value="M.Tech">M.Tech</option>
                    <option value="Ph.D.">Ph.D.</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Intake Capacity</label>
                  <input
                    type="number"
                    min={10} max={300}
                    value={editDeptIntakeCapacity}
                    onChange={(e) => setEditDeptIntakeCapacity(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Accent Theme Color</label>
                <select
                  value={editDeptAccentColor}
                  onChange={(e) => setEditDeptAccentColor(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold text-slate-800"
                >
                  <option value="#6366f1">Indigo (Default)</option>
                  <option value="#10b981">Emerald (Green)</option>
                  <option value="#3b82f6">Blue</option>
                  <option value="#f59e0b">Amber (Orange)</option>
                  <option value="#ec4899">Pink</option>
                  <option value="#8b5cf6">Purple</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditDeptModal(false);
                    setSelectedEditDept(null);
                  }}
                  className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
