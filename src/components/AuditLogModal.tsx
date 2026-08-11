import React from 'react';
import { AuditLog } from '../types';
import { X, History, Clock, ShieldCheck, UserCheck, Download } from 'lucide-react';
import { exportToCSV } from '../utils/exporter';

interface AuditLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditLogs: AuditLog[];
}

export const AuditLogModal: React.FC<AuditLogModalProps> = ({
  isOpen,
  onClose,
  auditLogs
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] flex flex-col space-y-4">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              System Audit Trail & Accountability Log
            </h3>
            <p className="text-xs text-slate-500">
              Immutable record of every session entry, attendance modification, score edit, and admin action.
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audit Log Table */}
        <div className="overflow-y-auto flex-1 divide-y divide-slate-100 border border-slate-200 rounded-xl">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors text-xs space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{log.action}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-800 border border-slate-200">
                    {log.userRole}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3" /> {log.timestamp}
                </span>
              </div>

              <p className="text-slate-700 font-medium">{log.entity}</p>
              <p className="text-slate-500">{log.details}</p>

              {(log.oldValue || log.newValue) && (
                <div className="flex items-center gap-3 text-[11px] font-mono bg-slate-100/70 p-1.5 rounded-md mt-1">
                  <span className="text-red-600 font-semibold">Old Value: {log.oldValue || 'None'}</span>
                  <span>→</span>
                  <span className="text-emerald-600 font-semibold">New Value: {log.newValue}</span>
                </div>
              )}

              <p className="text-[10px] text-indigo-600 font-semibold pt-0.5">By: {log.userName}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            onClick={() => exportToCSV('system_audit_logs.csv', auditLogs)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export to CSV</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold"
          >
            Close Audit Log
          </button>
        </div>

      </div>
    </div>
  );
};
