import React, { useState } from 'react';
import { Subject } from '../types';
import { X, FileText, Send } from 'lucide-react';

interface NotesViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  onSaveNotes: (noteData: any) => void;
  prefilledNote?: { subjectId?: string; unitName?: string; topicName?: string } | null;
}

export const NotesViewerModal: React.FC<NotesViewerModalProps> = ({
  isOpen,
  onClose,
  subjects,
  onSaveNotes,
  prefilledNote
}) => {
  if (!isOpen) return null;

  const [subjectId, setSubjectId] = useState('subj-dbms');
  const [unitName, setUnitName] = useState('Unit 2: Normalization');
  const [topicName, setTopicName] = useState('Normalization Principles & 3NF Decomposition');
  const [content, setContent] = useState('');
  const [resourcesUrl, setResourcesUrl] = useState('https://cdn.institution.edu/docs/DBMS_Normalization.pdf');

  React.useEffect(() => {
    if (isOpen) {
      if (prefilledNote) {
        setSubjectId(prefilledNote.subjectId || 'subj-dbms');
        setUnitName(prefilledNote.unitName || '');
        setTopicName(prefilledNote.topicName || '');
      } else {
        setSubjectId('subj-dbms');
        setUnitName('Unit 2: Normalization');
        setTopicName('Normalization Principles & 3NF Decomposition');
      }
    }
  }, [isOpen, prefilledNote]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const selSubj = subjects.find((s) => s.id === subjectId) || subjects[0];
    onSaveNotes({
      subjectId: selSubj.id,
      subjectName: selSubj.name,
      unitName,
      topicName,
      teacherName: 'Prof. Raj Kumar',
      content,
      resourcesUrl,
      tags: [selSubj.code, 'Class Notes']
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              Publish Class Notes & Study Material
            </h3>
            <p className="text-xs text-slate-500">Attach lecture summaries, PDFs, and key takeaways for students.</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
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

          <div className="grid grid-cols-2 gap-3">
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
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Topic Name</label>
              <input
                type="text"
                required
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Lecture Notes / Concepts Covered</label>
            <textarea
              rows={4}
              required
              placeholder="Enter bullet points or key formula summaries..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Attached PDF Document URL</label>
            <input
              type="text"
              value={resourcesUrl}
              onChange={(e) => setResourcesUrl(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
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
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-xs flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish Notes</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
