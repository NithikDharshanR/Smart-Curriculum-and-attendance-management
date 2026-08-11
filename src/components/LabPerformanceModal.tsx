import React, { useState } from 'react';
import { Subject } from '../types';
import { X, Layers } from 'lucide-react';

interface LabPerformanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  onSaveLabSession: (labData: any) => void;
}

export const LabPerformanceModal: React.FC<LabPerformanceModalProps> = ({
  isOpen,
  onClose,
  subjects,
  onSaveLabSession
}) => {
  if (!isOpen) return null;

  const [experimentNo, setExperimentNo] = useState('6');
  const [experimentTitle, setExperimentTitle] = useState('PL/SQL Cursor & Stored Procedures Execution');
  const [subjectId, setSubjectId] = useState('subj-dblab');

  const [labRecords, setLabRecords] = useState([
    { studentId: 'student-1', studentName: 'Arun Kumar', registerNo: '312421104012', attendanceStatus: 'present', completionStatus: 'completed', practicalScore: 18, observationNotes: 'Good execution' },
    { studentId: 'student-2', studentName: 'Priya Sundaram', registerNo: '312421104045', attendanceStatus: 'present', completionStatus: 'completed', practicalScore: 20, observationNotes: 'Flawless code' },
    { studentId: 'student-3', studentName: 'Karthik V.', registerNo: '312421104028', attendanceStatus: 'present', completionStatus: 'completed', practicalScore: 19, observationNotes: 'Excellent' },
    { studentId: 'student-4', studentName: 'Rahul Mohan', registerNo: '312421104052', attendanceStatus: 'present', completionStatus: 'completed', practicalScore: 16, observationNotes: 'Needs cursor cleanup' },
    { studentId: 'student-5', studentName: 'Vijay Krishnan', registerNo: '312421104064', attendanceStatus: 'absent', completionStatus: 'pending', practicalScore: 0, observationNotes: 'Absent' }
  ]);

  const handleScoreChange = (studentId: string, val: string) => {
    setLabRecords((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, practicalScore: Number(val) || 0 } : s))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const selSubj = subjects.find((s) => s.id === subjectId) || subjects[0];
    onSaveLabSession({
      subjectId: selSubj.id,
      subjectName: selSubj.name,
      classId: 'class-cse-a',
      experimentNo: Number(experimentNo),
      experimentTitle,
      date: new Date().toISOString().split('T')[0],
      labRecordsList: labRecords
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              Record Lab Experiment Performance
            </h3>
            <p className="text-xs text-slate-500">Capture practical execution, completion status, and scores.</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Experiment No</label>
              <input
                type="number"
                required
                value={experimentNo}
                onChange={(e) => setExperimentNo(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Experiment Title</label>
              <input
                type="text"
                required
                value={experimentTitle}
                onChange={(e) => setExperimentTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-2">Student Practical Scores (out of 20)</label>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-52 overflow-y-auto">
              {labRecords.map((st) => (
                <div key={st.studentId} className="p-2.5 bg-white flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">{st.studentName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{st.registerNo}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      max={20}
                      min={0}
                      value={st.practicalScore}
                      onChange={(e) => handleScoreChange(st.studentId, e.target.value)}
                      className="w-16 px-2 py-1 text-right font-bold border border-slate-300 rounded-md text-blue-600"
                    />
                    <span className="text-slate-400 font-medium">/ 20</span>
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
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs"
            >
              Save Experiment Log
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
