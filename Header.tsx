import React, { useState, useEffect } from 'react';
import { UserRight, SupabaseConfig, Branch } from './types';
import { getThaiTimeStrWithSeconds, getThaiPeriodLabel, APP_TIME_ZONE } from './dateUtils';
import { Clock, Shield, Building2, Database, UserCheck, LogOut, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  currentUser: UserRight;
  supabaseConfig: SupabaseConfig;
  onOpenSupabaseModal: () => void;
  branches: Branch[];
  activeBranchFilter: string;
  onChangeBranchFilter: (branchId: string) => void;
  onQuickClockIn: () => void;
  onLogout?: () => void;
  onOpenPasswordModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  supabaseConfig,
  onOpenSupabaseModal,
  branches,
  activeBranchFilter,
  onChangeBranchFilter,
  onQuickClockIn,
  onLogout,
  onOpenPasswordModal,
}) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // หมายเหตุสำคัญ: เดิมใช้ d.toLocaleTimeString('th-TH', {...}) โดยไม่ระบุ hour12/hourCycle
  // ทำให้มือถือบางรุ่น (โดยเฉพาะ locale th-TH บน Android) ตีความเป็นแบบ 12 ชม. โดยไม่มี AM/PM กำกับ
  // พนักงานจึงเห็นเวลา 18:00 น. (6 โมงเย็น) แสดงเป็น "06:00 น." ทำให้สับสนว่าเป็นเช้าหรือเย็น
  // แก้โดยใช้ getThaiTimeStrWithSeconds (บังคับ 24 ชม. ชัดเจน + อิง timeZone Asia/Bangkok ตรงๆ
  // ไม่พึ่งพาโซนเวลาของเครื่อง) และเพิ่มคำบอกช่วงเวลาของวัน (เช้า/บ่าย/เย็น/กลางคืน) กำกับไว้ด้วย
  // เพื่อให้มั่นใจได้แม้ตัวเลขจะยังดูคล้ายกันก็ตาม
  const formatThaiDateTime = (d: Date) => {
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIME_ZONE, day: '2-digit' }).format(d);
    const monthIndex = parseInt(
      new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIME_ZONE, month: '2-digit' }).format(d),
      10
    ) - 1;
    const yearCE = parseInt(
      new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIME_ZONE, year: 'numeric' }).format(d),
      10
    );
    const monthNames = [
      'ม.ค.',
      'ก.พ.',
      'มี.ค.',
      'เม.ย.',
      'พ.ค.',
      'มิ.ย.',
      'ก.ค.',
      'ส.ค.',
      'ก.ย.',
      'ต.ค.',
      'พ.ย.',
      'ธ.ค.',
    ];
    const month = monthNames[monthIndex];
    const yearBE = yearCE + 543;
    const timeStr = getThaiTimeStrWithSeconds(d);
    const period = getThaiPeriodLabel(d);
    return `${parseInt(day, 10)} ${month} ${yearBE} | ${timeStr} น. (24 ชม. • ${period})`;
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* Top company info bar */}
      <div className="bg-[#1e293b] text-slate-300 px-4 py-1.5 text-xs flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-medium text-indigo-400">
            <Building2 className="w-3.5 h-3.5" />
            ห้างหุ้นส่วนจำกัด โนวาโซล (NOVASOL Ltd.)
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:inline text-slate-400 text-[11px]">
            ระบบบริหารจัดการเวลาเข้า-ออกงาน (GPS, Selfie & QR Code)
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Supabase status badge - visible only to Admin */}
          {currentUser.role === 'admin' && (
            <button
              onClick={onOpenSupabaseModal}
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-bold transition bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              title="ตั้งค่าการเชื่อมต่อ Supabase Database & Vercel Deployment (เฉพาะ Admin)"
            >
              <Database className="w-3 h-3 text-emerald-400" />
              <span>
                {supabaseConfig.isConnected ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Realtime เชื่อมต่อแล้ว
                  </span>
                ) : (
                  <span className="text-amber-400 font-bold">Realtime ยังไม่เชื่อมต่อ</span>
                )}
              </span>
            </button>
          )}

          {/* Clock Widget */}
          <div className="flex items-center gap-1.5 font-mono text-slate-200 bg-slate-800/90 px-2.5 py-0.5 rounded border border-slate-700 text-[11px]">
            <Clock className="w-3 h-3 text-indigo-400 animate-pulse" />
            <span>{formatThaiDateTime(time)}</span>
          </div>
        </div>
      </div>

      {/* Main Brand & Action Header */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
        {/* Logo and Name */}
        <div className="flex items-center gap-3">
          <div className="bg-white p-1 rounded-lg shadow-xs border border-slate-200 flex items-center justify-center">
            <img
              src="https://i.postimg.cc/FHGkmGKB/NOVASOL-1/logo.png"
              alt="NOVASOL Logo"
              className="h-9 w-auto object-contain"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-none">
                NOVASOL <span className="text-indigo-600 font-bold">TIME CLOCK</span>
              </h1>
              <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                SYSTEM ONLINE
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              ระบบลงเวลาเข้า-ออกงาน พนักงาน หจก.โนวาโซล
            </p>
          </div>
        </div>

        {/* Center/Right controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Branch Scoping Selector for Admin / Supervisor */}
          {currentUser.role !== 'staff' && (
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-md p-1">
              <Building2 className="w-4 h-4 text-slate-400 ml-2 mr-1" />
              <select
                value={activeBranchFilter}
                onChange={(e) => onChangeBranchFilter(e.target.value)}
                disabled={Boolean(currentUser.role !== 'admin' && currentUser.branchScope && currentUser.branchScope !== 'all')}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-hidden pr-2 cursor-pointer disabled:cursor-not-allowed"
              >
                {currentUser.role === 'admin' && (
                  <option value="all">🌐 แสดงทุกสาขา ({branches.length} สาขา)</option>
                )}
                {branches
                  .filter((b) =>
                    currentUser.role === 'admin' ||
                    !currentUser.branchScope ||
                    currentUser.branchScope === 'all' ||
                    b.id === currentUser.branchScope
                  )
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.type === 'hq' ? '🏢' : '🏪'} {b.name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          {/* Quick Check In / Check Out Selfie & QR Button */}
          <button
            onClick={onQuickClockIn}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-md shadow-xs active:scale-98 transition-colors cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>ลงเวลาเข้า-ออกงาน (Selfie/GPS)</span>
          </button>

          {/* Current User Info & Logout */}
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-md border border-slate-200">
            <div className="flex items-center gap-2 px-2">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${currentUser.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>
                <Shield className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-800 leading-tight">
                  {currentUser.fullName}
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  สิทธิ: {currentUser.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : currentUser.role === 'supervisor' ? 'หัวหน้าสาขา' : 'พนักงาน'}
                </div>
              </div>
            </div>

            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ml-1"
                title="ออกจากระบบ"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ออกจากระบบ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
