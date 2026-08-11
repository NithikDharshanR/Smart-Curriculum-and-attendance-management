import React, { useState } from 'react';
import { Subject } from '../types';
import { X, Award } from 'lucide-react';

interface EnterMarksModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  onSaveAssessment: (assessmentData: any) => void;
}

export const EnterMarksModal: React.FC<EnterMarksModalProps> = ({
  isOpen,
  onClose,
  subjects,
  onSaveAssessment
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('Continuous Assessment Test 1 (CAT 1)');
  const [maxMarks, setMaxMarks] = useState('50');
  const [subjectId, setSubjectId] = useState('subj-dbms');

  const [studentMarks, setStudentMarks] = useState([
    { studentId: 'student-1', studentName: 'Arun Kumar', registerNo: '312421104012', marksObtained: 42 },
    { studentId: 'student-2', studentName: 'Priya Sundaram', registerNo: '312421104045', marksObtained: 47 },
    { studentId: 'student-3', studentName: 'Karthik V.', registerNo: '312421104028', marksObtained: 44 },
    { studentId: 'student-4', studentName: 'Rahul Mohan', registerNo: '312421104052', marksObtained: 36 },
    { studentId: 'student-5', studentName: 'Vijay Krishnan', registerNo: '312421104064', marksObtained: 24 }
  ]);

  const handleMarkChange = (studentId: string, val: string) => {
    setStudentMarks((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, marksObtained: Number(val) || 0 } : s))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const selSubj = subjects.find((s) => s.id === subjectId) || subjects[0];
    onSaveAssessment({
      subjectId: selSubj.id,
      subjectName: selSubj.name,
      classId: 'class-cse-a',
      className: 'CSE-A',
      title,
      maxMarks: Number(maxMarks),
      date: new Date().toISOString().split('T')[0],
      marksList: studentMarks
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              Record CAT Assessment Test Marks
            </h3>
            <p className="text-xs text-slate-500">Spreadsheet mark entry for continuous assessment tests.</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assessment Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Max Marks</label>
              <input
                type="number"
                required
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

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
            <label className="block font-semibold text-slate-700 mb-2">Student Scorecard List</label>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-52 overflow-y-auto">
              {studentMarks.map((st) => (
                <div key={st.studentId} className="p-2.5 bg-white flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">{st.studentName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{st.registerNo}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      max={maxMarks}
                      min={0}
                      value={st.marksObtained}
                      onChange={(e) => handleMarkChange(st.studentId, e.target.value)}
                      className="w-16 px-2 py-1 text-right font-bold border border-slate-300 rounded-md text-indigo-600"
                    />
                    <span className="text-slate-400 font-medium">/ {maxMarks}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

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
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shadow-xs"
            >
              Save Marks & Submit
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
