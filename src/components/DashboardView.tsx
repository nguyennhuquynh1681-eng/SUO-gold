import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  Globe,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { computeProfileCompleteness, getAverageGpa } from '../services/methodMatching';
import { CareerPreferenceQuiz } from './CareerPreferenceQuiz';

export function DashboardView() {
  const { activeAccount, workspace, programs, setActiveNav, setAuthOpen } = useWorkspace();
  const [forceShowQuiz, setForceShowQuiz] = useState(false);

  if (!workspace) return null;

  const { profile, savedStrategies, shortlistedProgramIds } = workspace;
  const completeness = computeProfileCompleteness(profile);
  const avgGpa = getAverageGpa(profile);
  const latestStrategy = savedStrategies[0] ?? null;

  const shortlistedPrograms = shortlistedProgramIds
    .map((id) => programs.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const greetingName =
    activeAccount?.fullName || (profile.fullName && profile.fullName !== 'bạn' ? profile.fullName : '');

  return (
    <div className="space-y-5">
      {/* Deep Pine Forest Hero — Mệnh Mộc + Vàng Cam */}
      <section className="relative overflow-hidden rounded-2xl bg-[#132A24] text-[#F4F8F5] p-5 sm:p-7 border border-[#23453B] shadow-md">
        <svg
          aria-hidden="true"
          className="absolute right-0 top-0 h-full w-72 opacity-25 pointer-events-none"
          viewBox="0 0 320 220"
          fill="none"
        >
          <circle cx="250" cy="40" r="110" stroke="#F59E0B" strokeWidth="1.25" />
          <circle cx="250" cy="40" r="72" stroke="#FB923C" strokeWidth="1.25" strokeDasharray="6 6" />
          <circle cx="250" cy="40" r="30" fill="#F59E0B" fillOpacity="0.22" />
          <path d="M90 210L250 40L320 120" stroke="#34D399" strokeWidth="1.25" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FBBF24]">
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
              <span>
                {greetingName ? `Xin chào, ${greetingName}` : 'Smart UniChoice · Định hướng xét tuyển'}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-[#F8FAF8]">
              Tương lai của bạn. Chiến lược của bạn.
            </h1>

            <p className="text-xs sm:text-sm text-[#B7CEC2] leading-relaxed">
              Khám phá năng lực cá nhân và tối ưu chiến lược xét tuyển đại học theo quy chế 2026–2028.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveNav('strategy')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F59E0B] hover:bg-[#FBBF24] text-[#13241E] text-xs font-extrabold uppercase tracking-wider rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <Target className="w-4 h-4 shrink-0" />
              <span>BẮT ĐẦU PHÂN TÍCH</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setForceShowQuiz((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#1B3B32] hover:bg-[#234B40] text-[#F8FAF8] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 border border-[#2C594B]"
            >
              <Compass className="w-4 h-4 shrink-0 text-[#FBBF24]" />
              <span>{forceShowQuiz ? 'Thu gọn trắc nghiệm' : profile.surveyResult ? 'Làm lại trắc nghiệm' : 'Trắc nghiệm định hướng'}</span>
            </button>

            {!activeAccount && (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-transparent hover:bg-[#1B3B32] border border-[#F59E0B]/45 text-[#FDE68A] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <span>Đăng nhập</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Compact Quiz Launch Banner (expandable on demand for clean breathing room) */}
      {forceShowQuiz ? (
        <CareerPreferenceQuiz
          variant="dashboard"
          onDismiss={() => setForceShowQuiz(false)}
          onCompleteNavigateStrategy={() => setActiveNav('strategy')}
        />
      ) : (
        <div className="bg-white border border-[#D7E3DA] rounded-2xl px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-[#13241E]">
            <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/35 text-[#B45309] flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-medium">
              {profile.surveyResult
                ? `${profile.careerDirection || 'Đã lưu định hướng'} · ${shortlistedPrograms.length} trường quan tâm`
                : 'Làm nhanh trắc nghiệm 5 bước để định hướng ngành, tổ hợp môn & phương thức ưu tiên.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setForceShowQuiz(true)}
            className="px-3.5 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold whitespace-nowrap transition-colors"
          >
            {profile.surveyResult ? 'Mở trắc nghiệm →' : 'Làm trắc nghiệm →'}
          </button>
        </div>
      )}

      {/* 4 Crisp Bright Overview Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Tiến độ hồ sơ */}
        <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/35 text-[#B45309] flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#13241E]">
                    Tiến độ hồ sơ
                  </h2>
                  <div className="text-[11px] font-medium text-[#5F786D]">
                    Học bạ · Thi THPT · Chứng chỉ QT
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-2xl font-extrabold text-[#D97706]">
                {completeness.percent}%
              </span>
            </div>

            <div className="h-2 bg-[#E6EFE8] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#D97706] to-[#EA580C] rounded-full transition-all"
                style={{ width: `${Math.max(6, completeness.percent)}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#15803D] shrink-0" />
                <div>
                  <div className="text-[10px] font-semibold text-[#5F786D]">GPA</div>
                  <div className="font-mono-num text-sm font-bold text-[#13241E]">
                    {avgGpa ?? '—'}
                  </div>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#D97706] shrink-0" />
                <div>
                  <div className="text-[10px] font-semibold text-[#5F786D]">THPT</div>
                  <div className="font-mono-num text-sm font-bold text-[#13241E]">
                    {profile.estimatedExamScore ?? '—'}
                  </div>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#0F766E] shrink-0" />
                <div>
                  <div className="text-[10px] font-semibold text-[#5F786D]">IELTS</div>
                  <div className="font-mono-num text-sm font-bold text-[#13241E]">
                    {profile.ieltsScore ?? '—'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E6EFE8] flex items-center justify-between text-xs">
            <span className="text-[#5F786D] font-medium">
              {completeness.completedCount}/{completeness.totalCount} nhóm dữ liệu
            </span>
            <button
              type="button"
              onClick={() => setActiveNav('profile')}
              className="inline-flex items-center gap-1 font-bold text-[#B45309] hover:text-[#EA580C] whitespace-nowrap transition-colors"
            >
              <span>Cập nhật hồ sơ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* 2. Chiến lược gần nhất */}
        <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] flex items-center justify-center shrink-0">
                  <Target className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#13241E]">
                    Chiến lược gần nhất
                  </h2>
                  <div className="text-[11px] font-medium text-[#5F786D]">
                    Smart Method Matching
                  </div>
                </div>
              </div>
              {latestStrategy && (
                <span className="text-xs font-mono-num font-bold text-[#15803D]">
                  {latestStrategy.targetYear}
                </span>
              )}
            </div>

            {latestStrategy ? (
              <div className="space-y-2">
                <div className="text-xs sm:text-sm font-bold text-[#13241E] flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span className="truncate">
                    {latestStrategy.universityName} · {latestStrategy.majorName}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {latestStrategy.recommendedMethods.map((rm, i) => (
                    <div
                      key={rm.methodCode + rm.tier}
                      className="p-2 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center gap-2.5 text-xs"
                    >
                      <span className="w-5 h-5 rounded-md bg-[#D97706] text-white font-mono-num text-[11px] font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="font-semibold text-[#13241E] truncate">{rm.methodLabel}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-[#F7FAF7] border border-dashed border-[#B8CCC0] text-xs text-[#3D574C] flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>Chưa lưu chiến lược. Chọn trường & ngành để Smart Method Matching phân tích.</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#E6EFE8] flex items-center justify-between text-xs">
            <span className="text-[#5F786D] font-medium">{savedStrategies.length} chiến lược đã lưu</span>
            <button
              type="button"
              onClick={() => setActiveNav('strategy')}
              className="inline-flex items-center gap-1 font-bold text-[#15803D] hover:text-[#166534] whitespace-nowrap transition-colors"
            >
              <span>Phân tích ngay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* 3. Trường và ngành đang quan tâm */}
        <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FFEDD5] border border-[#FDBA74] text-[#C2410C] flex items-center justify-center shrink-0">
                  <Bookmark className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#13241E]">
                    Trường & ngành quan tâm
                  </h2>
                  <div className="text-[11px] font-medium text-[#5F786D]">
                    Danh sách theo dõi
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-xl font-extrabold text-[#EA580C]">
                {shortlistedPrograms.length}
              </span>
            </div>

            {shortlistedPrograms.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-[#F7FAF7] border border-dashed border-[#B8CCC0] text-xs text-[#3D574C] flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-[#EA580C] shrink-0" />
                <span>Mở trắc nghiệm hoặc tìm trường để thêm vào danh sách theo dõi.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {shortlistedPrograms.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    className="px-3 py-2 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Building2 className="w-4 h-4 text-[#D97706] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#13241E] truncate">
                          {p.universityShort}
                        </div>
                        <div className="text-[11px] text-[#5F786D] truncate">{p.majorName}</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono-num font-bold text-[#B45309] shrink-0">
                      {p.methods.length} PT
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#E6EFE8] flex items-center justify-between text-xs">
            <span className="text-[#5F786D] font-medium">{workspace.wishes.length} nguyện vọng đã xếp</span>
            <button
              type="button"
              onClick={() => setActiveNav('strategy')}
              className="inline-flex items-center gap-1 font-bold text-[#B45309] hover:text-[#EA580C] whitespace-nowrap transition-colors"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* 4. Quy chế tuyển sinh 2026–2028 */}
        <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] flex items-center justify-center shrink-0">
                <Scale className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#13241E]">
                  Quy chế tuyển sinh 2026–2028
                </h2>
                <div className="text-[11px] font-medium text-[#5F786D]">
                  Giới hạn phương thức & Quy đổi
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-start gap-2.5 text-xs">
                <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#13241E]">Thông tư 95/2026/TT-BGDĐT</div>
                  <div className="text-[#3D574C] mt-0.5">
                    Tối đa 5 PT/trường (2026) · 3 PT/ngành (2027) · 2 PT/ngành (2028)
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-start gap-2.5 text-xs">
                <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#13241E]">Thông tư 06/2026/TT-BGDĐT</div>
                  <div className="text-[#3D574C] mt-0.5">
                    Minh bạch công thức quy đổi & giữ nguyên thứ tự nguyện vọng yêu thích
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E6EFE8] flex items-center justify-between text-xs">
            <span className="text-[#5F786D] font-medium">Nguồn Bộ GD&ĐT</span>
            <button
              type="button"
              onClick={() => setActiveNav('counseling')}
              className="inline-flex items-center gap-1 font-bold text-[#0F766E] hover:text-[#115E59] whitespace-nowrap transition-colors"
            >
              <span>Hỏi AI Advisor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
