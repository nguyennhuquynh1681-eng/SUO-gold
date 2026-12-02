import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Compass,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { SUBJECT_OPTIONS } from '../data/mockDataset';
import { BrandLogo } from './BrandLogo';

export function OnboardingFlow() {
  const {
    workspace,
    programs,
    setOnboardingStep,
    completeOnboarding,
    updateProfile,
    toggleShortlistProgram,
  } = useWorkspace();

  if (!workspace) return null;

  const step = Math.min(Math.max(workspace.onboardingStep, 0), 3);
  const [grade, setGrade] = useState(workspace.profile.grade || 'Lớp 12');
  const [graduationYear, setGraduationYear] = useState<2026 | 2027 | 2028>(
    workspace.profile.graduationYear || 2026
  );
  const [examScore, setExamScore] = useState(
    workspace.profile.estimatedExamScore ? String(workspace.profile.estimatedExamScore) : ''
  );
  const [strongSubjects, setStrongSubjects] = useState<string[]>(workspace.profile.strongSubjects);

  const toggleSubject = (subj: string) => {
    setStrongSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const handleSaveStep1 = () => {
    const parsedScore = examScore.trim() ? Number(examScore) : null;
    updateProfile({
      grade,
      graduationYear,
      estimatedExamScore:
        parsedScore !== null && !Number.isNaN(parsedScore) && parsedScore >= 0 && parsedScore <= 30
          ? parsedScore
          : null,
      strongSubjects,
    });
    setOnboardingStep(1);
  };

  const stepsMeta = [
    { label: 'Hoàn thiện hồ sơ', icon: User },
    { label: 'Chọn trường & ngành', icon: Compass },
    { label: 'Phân tích phương thức', icon: Target },
    { label: 'Lưu & Nhận tư vấn', icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-[#F1F6F2] text-[#13241E] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl bg-white border border-[#D7E3DA] rounded-2xl overflow-hidden shadow-xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#15803D] via-[#F59E0B] to-[#EA580C]" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6EFE8]">
            <BrandLogo tone="light" />
            <div className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              Bước {step + 1} / 4 · {stepsMeta[step].label}
            </div>
          </div>

          {/* 4-Step Progress Bar */}
          <div className="grid grid-cols-4 gap-2 mt-4 mb-6">
            {stepsMeta.map((s, idx) => (
              <div key={s.label} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    idx <= step ? 'bg-[#D97706]' : 'bg-[#E6EFE8]'
                  }`}
                />
                <div
                  className={`text-[11px] font-semibold truncate ${
                    idx <= step ? 'text-[#13241E]' : 'text-[#5F786D]'
                  }`}
                >
                  {idx + 1}. {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Step 1: Hoàn thiện hồ sơ cá nhân */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                  Bước 1 / 4 · Hồ sơ cá nhân
                </div>
                <h1 className="font-display text-2xl font-bold text-[#13241E] mt-1">
                  Hoàn thiện nhanh năng lực học tập
                </h1>
                <p className="text-sm text-[#3D574C] mt-1">
                  Thông tin này giúp Smart Method Matching loại bỏ phương thức không đủ điều kiện và giữ đúng thế mạnh của bạn. Có thể bỏ qua nếu bạn muốn nhập sau.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Khối lớp</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="Lớp 11">Lớp 11</option>
                    <option value="Lớp 12">Lớp 12</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Năm dự kiến xét tuyển
                  </label>
                  <select
                    value={graduationYear}
                    onChange={(e) =>
                      setGraduationYear(Number(e.target.value) as 2026 | 2027 | 2028)
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                  >
                    <option value={2026}>2026 (tối đa 5 PT/trường)</option>
                    <option value={2027}>2027 (tối đa 3 PT/ngành)</option>
                    <option value={2028}>2028 (tối đa 2 PT/ngành)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Điểm THPT thử/dự kiến (30)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="30"
                    placeholder="VD: 26.5"
                    value={examScore}
                    onChange={(e) => setExamScore(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-2">
                  Môn học thế mạnh
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((subj) => {
                    const active = strongSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleSubject(subj)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#D97706] border-[#D97706] text-white'
                            : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]/50'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Chọn trường và ngành quan tâm */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                  Bước 2 / 4 · Định hướng mục tiêu
                </div>
                <h2 className="font-display text-2xl font-bold text-[#13241E] mt-1">
                  Chọn trường và ngành đang quan tâm
                </h2>
                <p className="text-sm text-[#3D574C] mt-1">
                  Chọn trước 1–3 trường/ngành tiêu biểu để theo dõi trên Trang chủ và phân tích ngay phương thức xét tuyển.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                {programs.slice(0, 8).map((p) => {
                  const selected = workspace.shortlistedProgramIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleShortlistProgram(p.id, p.majorId)}
                      className={`text-left p-3 rounded-xl border transition-colors flex items-start justify-between gap-2 ${
                        selected
                          ? 'bg-[#FFFBEB] border-[#D97706]'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] hover:border-[#D97706]/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#B45309] truncate">
                          {p.universityShort}
                        </div>
                        <div className="text-sm font-bold text-[#13241E] truncate">
                          {p.majorName}
                        </div>
                        <div className="text-[11px] text-[#5F786D] mt-0.5">
                          {p.region} · {p.methods.length} phương thức
                        </div>
                      </div>
                      <Bookmark
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          selected ? 'text-[#D97706] fill-[#D97706]' : 'text-[#8FA99B]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Phân tích phương thức xét tuyển */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                  Bước 3 / 4 · Smart Method Matching
                </div>
                <h2 className="font-display text-2xl font-bold text-[#13241E] mt-1">
                  Phân tích phương thức xét tuyển tối ưu
                </h2>
                <p className="text-sm text-[#3D574C] mt-1">
                  Smart UniChoice đánh giá đồng thời 6 tiêu chí thực tế theo Thông tư 95/2026/TT-BGDĐT thay vì chỉ nhìn vào điểm quy đổi:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  '1. Mức độ phù hợp với năng lực hiện tại',
                  '2. Khả năng tận dụng môn thế mạnh & chứng chỉ sẵn có',
                  '3. Cân bằng mức độ cạnh tranh của ngành/trường',
                  '4. Tối ưu chi phí và thời gian ôn thi',
                  '5. Kiểm tra điều kiện sàn bắt buộc (GPA, IELTS, giải HSG)',
                  '6. Chỉ giữ 1–3 phương thức ưu tiên, không dàn trải',
                ].map((txt) => (
                  <div
                    key={txt}
                    className="p-3 rounded-xl bg-[#F7FAF7] border border-[#D7E3DA] font-medium text-[#13241E] flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>{txt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Lưu chiến lược và nhận tư vấn */}
          {step === 3 && (
            <div className="space-y-4 py-2">
              <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] text-[#15803D] flex items-center justify-center border border-[#A7F3D0]">
                <Check className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                Bước 4 / 4 · Sẵn sàng bắt đầu
              </div>
              <h2 className="font-display text-2xl font-bold text-[#13241E]">
                Lưu chiến lược và nhận tư vấn cá nhân hóa
              </h2>
              <p className="text-sm text-[#3D574C] leading-relaxed">
                Bạn đã sẵn sàng! Sau bước này, Smart UniChoice sẽ mở tour hướng dẫn nhanh qua 4 khu vực chính: Trang chủ, Hồ sơ cá nhân, Chiến lược xét tuyển và Phòng tư vấn ảo.
              </p>
            </div>
          )}

          {/* Footer Controls */}
          <div className="mt-7 pt-4 border-t border-[#E6EFE8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setOnboardingStep(step - 1)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#3D574C] hover:text-[#13241E] border border-[#D7E3DA] rounded-xl inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay lại</span>
                </button>
              )}
              <button
                type="button"
                onClick={completeOnboarding}
                className="px-3.5 py-2 text-xs font-semibold text-[#5F786D] hover:text-[#13241E]"
              >
                Bỏ qua
              </button>
            </div>

            <div className="flex items-center gap-2">
              {step === 0 && (
                <button
                  type="button"
                  onClick={handleSaveStep1}
                  className="px-5 py-2.5 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2"
                >
                  <span>Tiếp tục</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {(step === 1 || step === 2) && (
                <button
                  type="button"
                  onClick={() => setOnboardingStep(step + 1)}
                  className="px-5 py-2.5 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2"
                >
                  <span>Tiếp tục</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {step === 3 && (
                <button
                  type="button"
                  onClick={completeOnboarding}
                  className="px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2"
                >
                  <span>Vào ứng dụng & Xem hướng dẫn</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
