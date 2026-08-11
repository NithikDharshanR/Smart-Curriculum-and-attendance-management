import React from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Building2,
  Users,
  BookOpen,
  UserCheck,
  Search,
  Bell,
  Clock,
  ChevronDown,
  History,
  KeyRound,
  LogOut
} from 'lucide-react';
import { Role, User } from '../types';

interface HeaderProps {
  currentRole: Role;
  currentUser: User;
  allUsers: User[];
  onSwitchRole: (role: Role) => void;
  onOpenAuditLogs: () => void;
  onOpenChangePasswordModal: () => void;
  onSignOut: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onUpdateAvatar?: (avatarBase64: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  currentUser,
  allUsers,
  onSwitchRole,
  onOpenAuditLogs,
  onOpenChangePasswordModal,
  onSignOut,
  searchTerm,
  onSearchChange,
  onUpdateAvatar
}) => {
  const [showRoleDropdown, setShowRoleDropdown] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);

  const roleLabels: Record<Role, { title: string; icon: React.ReactNode; color: string }> = {
    admin: { title: 'Admin', icon: <ShieldCheck className="w-4 h-4 text-purple-600" />, color: 'bg-purple-100 text-purple-800' },
    principal: { title: 'Principal', icon: <Building2 className="w-4 h-4 text-blue-600" />, color: 'bg-blue-100 text-blue-800' },
    hod: { title: 'HOD (CSE)', icon: <Users className="w-4 h-4 text-indigo-600" />, color: 'bg-indigo-100 text-indigo-800' },
    teacher: { title: 'Teacher (Prof. Raj)', icon: <BookOpen className="w-4 h-4 text-emerald-600" />, color: 'bg-emerald-100 text-emerald-800' },
    student: { title: 'Student (Arun)', icon: <UserCheck className="w-4 h-4 text-amber-600" />, color: 'bg-amber-100 text-amber-800' }
  };

  const notifications = [
    { id: '1', title: 'CAT 1 Marks Entered', time: '10 mins ago', type: 'info' },
    { id: '2', title: '3 Students At Risk in CSE-A', time: '1 hour ago', type: 'warning' },
    { id: '3', title: 'DBMS Assignment 3 Submitted by 34 students', time: '3 hours ago', type: 'success' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & System Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base leading-tight">Smart Academic OS</span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  2026-27
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Activity & Attendance Intelligence Platform
              </p>
            </div>
          </div>

          {/* Global Search Bar */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search subjects, topics, students, notes or records..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-slate-900 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Right Controls & Role Switcher */}
          <div className="flex items-center gap-3">
            
            {/* Audit Log Trigger */}
            <button
              id="audit-log-btn"
              onClick={onOpenAuditLogs}
              title="View System Audit Trail"
              className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium border border-slate-200"
            >
              <History className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Audit Trail</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                id="notifications-btn"
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors relative border border-slate-200"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900">Academic Alerts & System Notices</span>
                    <span className="text-[10px] text-slate-500">Live feed</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {notifications.map((n) => (
                      <div key={n.id} className="px-4 py-2.5 hover:bg-slate-50 transition-colors">
                        <p className="text-xs font-medium text-slate-800">{n.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {n.time}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Role Switcher Selector */}
            <div className="relative">
              <button
                id="role-switcher-btn"
                onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                className="flex items-center gap-2 pl-3 pr-2 py-1.5 bg-slate-100 hover:bg-slate-200/80 border border-slate-300 rounded-lg transition-all text-left"
              >
                <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-200 border border-white shrink-0">
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                    alt={currentUser.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="hidden sm:block">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900 leading-tight">{currentUser.name}</span>
                    <span className={`px-1.5 py-0.25 text-[10px] font-bold rounded-md ${roleLabels[currentRole].color}`}>
                      {roleLabels[currentRole].title}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-none mt-0.5">{currentUser.title}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 ml-1" />
              </button>

              {showRoleDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-3 z-50">
                  
                  {/* Account Identity Card */}
                  <div className="px-4 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="relative group shrink-0 w-10 h-10">
                        <img
                          src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                          alt={currentUser.name}
                          className="w-full h-full rounded-full object-cover ring-2 ring-slate-100"
                        />
                        <label className="absolute inset-0 rounded-full bg-slate-950/50 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity text-white text-[9px] font-bold uppercase tracking-wider">
                          Edit
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file && onUpdateAvatar) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') {
                                    onUpdateAvatar(reader.result);
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">{currentUser.email}</div>
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${roleLabels[currentRole].color}`}>
                            {roleLabels[currentRole].title.toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono font-semibold bg-slate-100 px-1.5 py-0.5 rounded">
                            ID: {currentUser.username || currentUser.id}
                          </span>
                        </div>
                      </div>
                    </div>

                    {(currentUser.departmentName || currentUser.className) && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] text-slate-600 flex items-center justify-between">
                        <span className="text-slate-400 font-medium">Assigned Scope:</span>
                        <span className="font-semibold text-slate-800">{currentUser.departmentName || currentUser.className}</span>
                      </div>
                    )}
                  </div>

                  {/* Account Security Actions */}
                  <div className="pt-2 px-1 space-y-1">
                    <button
                      onClick={() => {
                        setShowRoleDropdown(false);
                        onOpenChangePasswordModal();
                      }}
                      className="w-full px-3 py-2 flex items-center justify-between text-xs text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium group"
                    >
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
                        <span>Change Security Password</span>
                      </div>
                      <span className="text-[10px] text-slate-400">Settings</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowRoleDropdown(false);
                        onSignOut();
                      }}
                      className="w-full px-3 py-2 flex items-center justify-between text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors font-semibold group"
                    >
                      <div className="flex items-center gap-2">
                        <LogOut className="w-4 h-4 text-red-600 group-hover:translate-x-0.5 transition-transform" />
                        <span>Sign Out / Switch User</span>
                      </div>
                      <span className="text-[10px] text-red-400">Lock</span>
                    </button>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-100 px-4 text-[10px] text-slate-400 text-center">
                    Authenticated with RBAC Security Guard
                  </div>

                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
