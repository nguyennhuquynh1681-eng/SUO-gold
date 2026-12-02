import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { UserRole } from '../types';
import { BrandLogo } from './BrandLogo';

export function AuthScreen() {
  const { accounts, login, register, resetPassword, switchAccount, setAuthOpen } = useWorkspace();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('minh.anh@student.edu.vn');
  const [password, setPassword] = useState('demo1234');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (!res.ok) setError(res.error || 'Đã có lỗi xảy ra.');
      } else if (mode === 'register') {
        const res = await register(fullName, email, password, role);
        if (!res.ok) setError(res.error || 'Đã có lỗi xảy ra.');
      } else {
        const res = await resetPassword(email, password);
        if (!res.ok) {
          setError(res.error || 'Không thể đặt lại mật khẩu.');
        } else {
          setSuccessMsg('Đã cập nhật mật khẩu mới. Bạn có thể đăng nhập ngay bây giờ.');
          setMode('login');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F6F2] text-[#13241E] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl bg-white border border-[#D7E3DA] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xl">
        {/* Left Deep Pine Editorial Panel */}
        <div className="lg:col-span-5 bg-[#132A24] border-b lg:border-b-0 lg:border-r border-[#23453B] p-6 sm:p-8 flex flex-col justify-between relative text-[#F4F8F5]">
          <div>
            <div className="flex items-center justify-between gap-3">
              <BrandLogo tone="dark" />
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A3830] hover:bg-[#234B40] border border-[#2C594B] text-xs font-semibold text-[#E2ECE6] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Trang chủ</span>
              </button>
            </div>

            <div className="mt-6 text-[11px] font-bold uppercase tracking-wider text-[#FBBF24]">
              Hiểu mình · Chọn đúng · Tối ưu cơ hội
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAF8] mt-2 leading-snug">
              Chiến lược xét tuyển đại học cá nhân hóa cho học sinh THPT.
            </h1>
            <p className="text-sm text-[#B7CEC2] mt-3.5 leading-relaxed">
              Phân tích phương thức có lợi nhất theo năng lực thực tế, quy đổi điểm chuẩn hóa theo Thông tư 95/2026/TT-BGDĐT và tối ưu danh sách nguyện vọng.
            </p>
          </div>

          <div className="mt-6 space-y-3.5">
            <div className="overflow-hidden rounded-xl border border-[#285045] bg-[#18352D] aspect-[4/3]">
              <img
                src="/src/assets/images/hero_study_desk_1796189880456.jpg"
                alt="Không gian lập kế hoạch xét tuyển đại học"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-95"
              />
            </div>

            <div className="flex items-start gap-2.5 text-xs text-[#B7CEC2] leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#FBBF24]" />
              <span>
                Tài khoản học sinh và tài khoản giáo viên (Survey & Data Management) được phân quyền tách biệt, lưu cục bộ với SHA-256.
              </span>
            </div>
          </div>
        </div>

        {/* Right Auth & Switcher Panel */}
        <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EFE8] pb-4 mb-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                {mode === 'login'
                  ? 'Truy cập hồ sơ'
                  : mode === 'register'
                    ? 'Khởi tạo tài khoản'
                    : 'Khôi phục mật khẩu'}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#13241E] mt-0.5">
                {mode === 'login'
                  ? 'Đăng nhập tài khoản'
                  : mode === 'register'
                    ? 'Tạo tài khoản mới'
                    : 'Đặt lại mật khẩu'}
              </h2>
            </div>

            <div className="flex items-center bg-[#F1F6F2] p-1 rounded-xl border border-[#D7E3DA] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'login' ? 'bg-[#D97706] text-white' : 'text-[#3D574C] hover:text-[#13241E]'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                  setEmail('');
                  setPassword('');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'register' ? 'bg-[#D97706] text-white' : 'text-[#3D574C] hover:text-[#13241E]'
                }`}
              >
                Đăng ký
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Họ và tên</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Lê Bảo Ngọc"
                    className="w-full px-3.5 py-2.5 text-sm text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Vai trò</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 text-sm text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="student">Học sinh THPT</option>
                    <option value="teacher">Giáo viên / Cố vấn khảo sát</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                Email hoặc tên đăng nhập
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@student.edu.vn"
                className="w-full px-3.5 py-2.5 text-sm text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#3D574C]">
                  {mode === 'forgot' ? 'Mật khẩu mới' : 'Mật khẩu'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setPassword('');
                    }}
                    className="text-xs font-semibold text-[#B45309] hover:underline"
                  >
                    Quên mật khẩu?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 4 ký tự"
                className="w-full px-3.5 py-2.5 text-sm text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#15803D]">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {mode === 'forgot' && <KeyRound className="w-4 h-4" />}
              <span>
                {mode === 'login'
                  ? 'Đăng nhập'
                  : mode === 'register'
                    ? 'Đăng ký & Bắt đầu 4 bước hướng dẫn'
                    : 'Cập nhật mật khẩu mới'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Multi-account quick switcher */}
          <div className="mt-6 pt-4 border-t border-[#E6EFE8]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F786D]">
                Tài khoản trải nghiệm sẵn có ({accounts.length})
              </span>
              <span className="text-xs font-mono-num font-bold text-[#B45309]">
                Mật khẩu demo: demo1234
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {accounts.map((acc) => {
                const isTeacher = acc.role === 'teacher' || acc.role === 'admin';
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => switchAccount(acc.id)}
                    className="text-left p-2.5 rounded-xl border border-[#D7E3DA] bg-[#F7FAF7] hover:border-[#D97706] hover:bg-[#FFFBEB] transition-colors flex items-center gap-2.5"
                  >
                    <div
                      className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0 ${
                        isTeacher ? 'bg-[#132A24] text-[#FBBF24]' : 'bg-[#D97706] text-white'
                      }`}
                    >
                      {isTeacher ? (
                        <GraduationCap className="w-4 h-4" />
                      ) : (
                        <UserCheck className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#13241E] truncate">
                        {acc.fullName}
                      </div>
                      <div className="text-[11px] text-[#5F786D] truncate">
                        {isTeacher ? 'Giáo viên · Survey Admin' : 'Học sinh'} · {acc.email}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
