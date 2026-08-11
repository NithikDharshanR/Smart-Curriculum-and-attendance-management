import React, { useState } from 'react';
import { Subject, Topic, AttendanceRecord } from '../types';
import { X, Plus, CheckCircle2, XCircle, Clock, BookOpen, UserCheck } from 'lucide-react';

interface LogSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  topics: Topic[];
  onSaveSession: (sessionData: any) => void;
}

export const LogSessionModal: React.FC<LogSessionModalProps> = ({
  isOpen,
  onClose,
  subjects,
  topics,
  onSaveSession
}) => {
  if (!isOpen) return null;

  const [sessionType, setSessionType] = useState<'theory' | 'lab' | 'cat'>('theory');
  const [subjectId, setSubjectId] = useState('subj-dbms');
  const [topicName, setTopicName] = useState('Normalization (1NF, 2NF, 3NF & BCNF)');
  const [unitName, setUnitName] = useState('Unit 2: Relational Schema');
  const [notesText, setNotesText] = useState('');
  const [notesLink, setNotesLink] = useState('');

  const initialStudents: AttendanceRecord[] = [
    { studentId: 'student-1', studentName: 'Arun Kumar', registerNo: '312421104012', status: 'present' },
    { studentId: 'student-2', studentName: 'Priya Sundaram', registerNo: '312421104045', status: 'present' },
    { studentId: 'student-3', studentName: 'Karthik V.', registerNo: '312421104028', status: 'present' },
    { studentId: 'student-4', studentName: 'Rahul Mohan', registerNo: '312421104052', status: 'absent' },
    { studentId: 'student-5', studentName: 'Vijay Krishnan', registerNo: '312421104064', status: 'absent' }
  ];

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(initialStudents);

  const toggleStudentStatus = (studentId: string) => {
    setAttendanceRecords((prev) =>
      prev.map((r) => {
        if (r.studentId === studentId) {
          const nextStatus = r.status === 'present' ? 'absent' : r.status === 'absent' ? 'late' : 'present';
          return { ...r, status: nextStatus };
        }
        return r;
      })
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selSubj = subjects.find((s) => s.id === subjectId) || subjects[0];
    const presentCount = attendanceRecords.filter((r) => r.status === 'present' || r.status === 'late').length;
    const absentCount = attendanceRecords.filter((r) => r.status === 'absent').length;

    onSaveSession({
      subjectId: selSubj.id,
      subjectCode: selSubj.code,
      subjectName: selSubj.name,
      classId: 'class-cse-a',
      className: 'CSE-A',
      sessionType,
      unitName,
      topicName,
      topicStatus: 'completed',
      notesText,
      notesLink,
      attendanceRecords,
      presentCount,
      absentCount,
      totalStudents: 40
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              Log Academic Session & Record Attendance
            </h3>
            <p className="text-xs text-slate-500">Capture what was taught today and record student session presence.</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
          
          {/* Session Type Picker */}
          <div className="grid grid-cols-3 gap-2">
            {(['theory', 'lab', 'cat'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSessionType(type)}
                className={`py-2 px-3 rounded-lg font-bold border transition-all ${
                  sessionType === type
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {type.toUpperCase()} SESSION
              </button>
            ))}
          </div>

          {/* Subject & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Unit Title</label>
              <input
                type="text"
                required
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Topic Title */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Topic Taught / Covered</label>
            <input
              type="text"
              required
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          {/* Class Notes */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Class Discussion Notes & Key Takeaways</label>
            <textarea
              rows={2}
              placeholder="Enter brief notes or summary of concepts covered..."
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          {/* Student Attendance Matrix */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                Session Student Attendance (Click row to toggle Present / Absent / Late)
              </label>
              <span className="text-[11px] text-slate-500 font-medium">
                {attendanceRecords.filter((r) => r.status === 'present' || r.status === 'late').length} Present, {attendanceRecords.filter((r) => r.status === 'absent').length} Absent
              </span>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
              {attendanceRecords.map((st) => (
                <div
                  key={st.studentId}
                  onClick={() => toggleStudentStatus(st.studentId)}
                  className="p-2.5 bg-white hover:bg-slate-50 transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <span className="font-semibold text-slate-900 block">{st.studentName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{st.registerNo}</span>
                  </div>

                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                    st.status === 'present'
                      ? 'bg-emerald-100 text-emerald-800'
                      : st.status === 'absent'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {st.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs"
            >
              Save Session & Submit Event
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
