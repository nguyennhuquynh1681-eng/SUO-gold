import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  Compass,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HeartPulse,
  KeyRound,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  AWARD_OPTIONS,
  INTEREST_OPTIONS,
  MAJORS_CATALOG,
  SKILL_OPTIONS,
  SUBJECT_OPTIONS,
} from '../data/mockDataset';
import { exportStudentTestReport, getSourceLabel } from '../services/exportService';
import { computeProfileCompleteness, getAverageGpa } from '../services/methodMatching';
import { JournalEntry, ScoreOrigin, StudentProfile } from '../types';
import { CareerPreferenceQuiz } from './CareerPreferenceQuiz';

type ProfileTab = 'summary' | 'quiz' | 'wizard' | 'journey' | 'account';

const AVATAR_COLORS = ['#D97706', '#EA580C', '#15803D', '#0F766E', '#132A24'];

export function ProfileView() {
  const {
    activeAccount,
    workspace,
    programs,
    surveyWaves,
    updateProfile,
    updateAccountProfile,
    changePassword,
    addJournalEntry,
    deleteJournalEntry,
    submitBehavioralSurvey,
    setSurveyConsent,
    clearPersonalSurveyData,
    setActiveNav,
    setAuthOpen,
  } = useWorkspace();

  const [tab, setTab] = useState<ProfileTab>('summary');
  const [wizardStep, setWizardStep] = useState<0 | 1 | 2 | 3>(0);
  const [savedNotice, setSavedNotice] = useState('');

  if (!workspace) return null;

  const [draft, setDraft] = useState<StudentProfile>(workspace.profile);

  // Integrated Decision Journal Form State (inside Behavioral Metrics tab)
  const defaultProg = programs[0];
  const [journalUni, setJournalUni] = useState(defaultProg?.universityShort ?? 'ĐH Bách khoa HN');
  const [journalMajor, setJournalMajor] = useState(defaultProg?.majorName ?? 'Khoa học Máy tính');
  const [journalMethod, setJournalMethod] = useState(
    defaultProg?.methods[0]?.methodLabel ?? 'Điểm thi tốt nghiệp THPT'
  );
  const [journalStatus, setJournalStatus] = useState<JournalEntry['status']>('Ưu tiên');
  const [journalReasonChosen, setJournalReasonChosen] = useState('');
  const [journalReasonEliminated, setJournalReasonEliminated] = useState('');
  const [journalChangeFactor, setJournalChangeFactor] = useState('');
  const [journalNotice, setJournalNotice] = useState('');

  // Journey Check-in / Survey State
  const [surveyWaveId, setSurveyWaveId] = useState(
    surveyWaves.find((w) => w.status === 'Đang mở')?.id ?? surveyWaves[0]?.id ?? 'wave-2026-post'
  );
  const [surveyPhase, setSurveyPhase] = useState<'Trước sử dụng' | 'Sau sử dụng'>('Sau sử dụng');
  const [hesitationLevel, setHesitationLevel] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [confidenceLevel, setConfidenceLevel] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [serviceSatisfaction, setServiceSatisfaction] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [needsPsychSupport, setNeedsPsychSupport] = useState(false);
  const [confusionArea, setConfusionArea] = useState('');
  const [selfNote, setSelfNote] = useState('');
  const [consentChecked, setConsentChecked] = useState(workspace.surveyConsentGranted);
  const [surveyFeedback, setSurveyFeedback] = useState('');

  // Account settings state
  const [accName, setAccName] = useState(activeAccount?.fullName ?? '');
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMessage, setPwMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const avgGpa = getAverageGpa(workspace.profile);
  const completeness = computeProfileCompleteness(workspace.profile);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 3200);
  };

  const saveDraftAndMove = (nextStep?: 0 | 1 | 2 | 3) => {
    updateProfile(draft);
    flashNotice('Đã lưu hồ sơ học tập. Hệ thống sẽ dùng dữ liệu mới khi phân tích phương thức xét tuyển.');
    if (nextStep !== undefined) {
      setWizardStep(nextStep);
    } else {
      setTab('summary');
    }
  };

  const toggleArr = (
    field: 'strongSubjects' | 'awards' | 'internationalCerts' | 'favoriteMajorGroups' | 'interests' | 'skills',
    val: string
  ) => {
    setDraft((prev) => {
      const curr = prev[field];
      const next = curr.includes(val) ? curr.filter((i) => i !== val) : [...curr, val];
      return { ...prev, [field]: next };
    });
  };

  const suggestedGroups = useMemo(() => {
    const groups: { name: string; reason: string; majors: string[] }[] = [];
    const subs = workspace.profile.strongSubjects;
    const favs = workspace.profile.favoriteMajorGroups;

    if (
      subs.some((s) => ['Toán', 'Tin học', 'Vật lý'].includes(s)) ||
      favs.includes('Công nghệ & Kỹ thuật')
    ) {
      groups.push({
        name: 'Công nghệ & Kỹ thuật',
        reason: 'Có nền tảng Toán / Tin / Vật lý hoặc định hướng công nghệ trong hồ sơ.',
        majors: MAJORS_CATALOG.filter((m) => m.group === 'Công nghệ & Kỹ thuật').map((m) => m.name),
      });
    }
    if (
      subs.some((s) => ['Toán', 'Tiếng Anh', 'GDKT & PL'].includes(s)) ||
      favs.includes('Kinh tế & Quản trị')
    ) {
      groups.push({
        name: 'Kinh tế & Quản trị',
        reason: 'Kết hợp tốt giữa tư duy số liệu, ngoại ngữ và thị trường.',
        majors: MAJORS_CATALOG.filter((m) => m.group === 'Kinh tế & Quản trị').map((m) => m.name),
      });
    }
    if (
      subs.some((s) => ['Tiếng Anh', 'Ngữ văn', 'Lịch sử'].includes(s)) ||
      favs.includes('Ngôn ngữ & Truyền thông')
    ) {
      groups.push({
        name: 'Ngôn ngữ & Truyền thông',
        reason: 'Phát huy thế mạnh ngôn ngữ, diễn đạt và giao tiếp quốc tế.',
        majors: MAJORS_CATALOG.filter((m) => m.group === 'Ngôn ngữ & Truyền thông').map((m) => m.name),
      });
    }
    if (
      subs.some((s) => ['Sinh học', 'Hóa học', 'Ngữ văn'].includes(s)) ||
      favs.includes('Khoa học Xã hội & Sức khỏe')
    ) {
      groups.push({
        name: 'Khoa học Xã hội & Sức khỏe',
        reason: 'Phù hợp thế mạnh Sinh – Hóa hoặc định hướng làm việc với con người.',
        majors: MAJORS_CATALOG.filter((m) => m.group === 'Khoa học Xã hội & Sức khỏe').map((m) => m.name),
      });
    }
    return groups;
  }, [workspace.profile.strongSubjects, workspace.profile.favoriteMajorGroups]);

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalUni.trim() || !journalMajor.trim()) return;
    addJournalEntry({
      universityName: journalUni.trim(),
      majorName: journalMajor.trim(),
      methodLabel: journalMethod.trim() || 'Chưa chọn phương thức',
      status: journalStatus,
      reasonChosen: journalReasonChosen.trim() || 'Phù hợp năng lực và định hướng hiện tại.',
      reasonEliminated: journalReasonEliminated.trim(),
      changeFactor: journalChangeFactor.trim() || 'Cập nhật từ quá trình rà soát hồ sơ',
      hesitationLevel,
      confidenceLevel,
    });
    setJournalReasonChosen('');
    setJournalReasonEliminated('');
    setJournalChangeFactor('');
    setJournalNotice('Đã ghi nhật ký quyết định và đồng bộ điểm phân vân/tự tin lên biểu đồ hành vi.');
    setTimeout(() => setJournalNotice(''), 3500);
  };

  const handleSurveySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) {
      setSurveyFeedback('Vui lòng đánh dấu đồng ý thu thập dữ liệu ẩn danh trước khi gửi khảo sát.');
      return;
    }
    const created = submitBehavioralSurvey({
      waveId: surveyWaveId,
      grade: workspace.profile.grade,
      phase: surveyPhase,
      consentGranted: true,
      optionsConsidered: workspace.shortlistedProgramIds.length + workspace.wishes.length,
      decisionMinutes: Math.max(1, Math.round(workspace.decisionTimeSeconds / 60)),
      choiceChangesCount: workspace.choiceChangeCount,
      hesitationLevel,
      confidenceLevel,
      topConfusionArea: confusionArea.trim() || 'Đang rà soát phương thức xét tuyển',
      selfAssessmentNote: selfNote.trim() || 'Đã tự đánh giá tiến trình trên Smart UniChoice.',
      sourceType: 'journey-checkin',
      serviceSatisfaction,
      needsPsychologySupport: needsPsychSupport,
      suggestedGroupNames: workspace.profile.surveyResult?.suggestedGroups.map((g) => g.groupName) ?? [],
      preferredRegion: workspace.profile.preferredRegion,
      financialCondition: workspace.profile.financialCondition,
    });
    setConfusionArea('');
    setSelfNote('');
    setSurveyFeedback(
      `Đã ghi nhận phiếu ${created.participantCode} vào Chỉ số hành vi & kho dữ liệu Tổ tâm lý học đường.`
    );
    setTimeout(() => setSurveyFeedback(''), 4000);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changePassword(curPw, newPw);
    if (res.ok) {
      setPwMessage({ ok: true, text: 'Đã cập nhật mật khẩu mới thành công.' });
      setCurPw('');
      setNewPw('');
    } else {
      setPwMessage({ ok: false, text: res.error || 'Không thể đổi mật khẩu.' });
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 400 * 1024) {
      flashNotice('Vui lòng chọn ảnh nhỏ hơn 400KB để lưu gọn trên trình duyệt.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateAccountProfile({ avatarUrl: reader.result });
        flashNotice('Đã cập nhật ảnh đại diện.');
      }
    };
    reader.readAsDataURL(file);
  };

  const decisionMinutes = Math.max(1, Math.round(workspace.decisionTimeSeconds / 60));

  return (
    <div className="space-y-5">
      {/* Deep Pine Header — Mệnh Mộc + Vàng Cam */}
      <header className="relative overflow-hidden bg-[#132A24] text-[#F4F8F5] rounded-2xl p-5 sm:p-6 border border-[#23453B] shadow-md">
        <svg
          aria-hidden="true"
          className="absolute right-0 top-0 h-full w-60 opacity-20 pointer-events-none"
          viewBox="0 0 240 160"
          fill="none"
        >
          <rect x="140" y="-20" width="110" height="110" rx="22" stroke="#F59E0B" strokeWidth="1.25" />
          <circle cx="195" cy="95" r="48" stroke="#FB923C" strokeWidth="1.25" strokeDasharray="5 5" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#1D3E35] border border-[#F59E0B]/40 text-[#FBBF24] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#F8FAF8]">
                Hồ sơ cá nhân & Nhật ký hành vi
              </h1>
              <p className="text-xs text-[#B7CEC2] mt-0.5">
                Năng lực học tập · Trắc nghiệm định hướng · Chỉ số hành vi & Nhật ký quyết định
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0E201B] rounded-xl border border-[#23453B] self-start lg:self-auto shrink-0">
            {[
              { id: 'summary' as ProfileTab, label: 'Hồ sơ tóm tắt', icon: User },
              { id: 'quiz' as ProfileTab, label: 'Trắc nghiệm', icon: Compass },
              { id: 'wizard' as ProfileTab, label: 'Nhập 4 bước', icon: FileCheck2 },
              { id: 'journey' as ProfileTab, label: 'Chỉ số hành vi & Nhật ký', icon: HeartPulse },
              { id: 'account' as ProfileTab, label: 'Tài khoản', icon: KeyRound },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    if (t.id === 'wizard') setDraft(workspace.profile);
                    setTab(t.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#F59E0B] text-[#13241E]'
                      : 'text-[#C6D9CE] hover:text-white hover:bg-[#1B3B32]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {savedNotice && (
        <div
          role="status"
          className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs sm:text-sm font-semibold text-[#15803D] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* TAB 1: PERSONAL ACADEMIC PROFILE SUMMARY */}
      {tab === 'summary' && (
        <div className="space-y-5">
          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-bold text-[#13241E]">
                  Mức độ hoàn thiện hồ sơ học thuật
                </span>
                <span className="font-mono-num text-sm font-extrabold text-[#D97706]">
                  {completeness.percent}% ({completeness.completedCount}/{completeness.totalCount} mục)
                </span>
              </div>
              <div className="w-full h-2 bg-[#E6EFE8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#D97706] to-[#EA580C] rounded-full transition-all"
                  style={{ width: `${Math.max(8, completeness.percent)}%` }}
                />
              </div>
              <p className="text-xs text-[#5F786D]">
                {workspace.profile.grade} · Dự kiến tốt nghiệp {workspace.profile.graduationYear} · Khu vực {workspace.profile.livingAreaPriority} ({workspace.profile.livingProvince || 'Chưa ghi tỉnh'}) · Mong muốn học tại {workspace.profile.preferredRegion}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setTab('quiz')}
                className="px-3.5 py-2 bg-[#F7FAF7] border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Trắc nghiệm định hướng
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(workspace.profile);
                  setTab('wizard');
                }}
                className="px-3.5 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Cập nhật điểm
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('strategy')}
                className="px-3.5 py-2 bg-[#132A24] hover:bg-[#1B3B32] text-[#FBBF24] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Phân tích chiến lược →
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#13241E]">
                <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <h2>Năng lực nổi bật & Điểm xét tuyển</h2>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8]">
                  <div className="text-xs font-medium text-[#5F786D]">GPA trung bình (10–12)</div>
                  <div className="font-mono-num text-xl font-extrabold text-[#13241E] mt-0.5">
                    {avgGpa !== null ? avgGpa.toFixed(2) : 'Chưa nhập'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8]">
                  <div className="text-xs font-medium text-[#5F786D]">
                    THPT ({workspace.profile.examScoreOrigin === 'actual' ? 'Thực tế' : 'Dự kiến'})
                  </div>
                  <div className="font-mono-num text-xl font-extrabold text-[#13241E] mt-0.5">
                    {workspace.profile.estimatedExamScore !== null
                      ? `${workspace.profile.estimatedExamScore}/30`
                      : 'Chưa nhập'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8]">
                  <div className="text-xs font-medium text-[#5F786D]">
                    ĐGNL ({workspace.profile.dgnlSystem === 'HN_150' ? 'HSA/150' : 'HCM/1200'})
                  </div>
                  <div className="font-mono-num text-lg font-extrabold text-[#13241E] mt-0.5">
                    {workspace.profile.dgnlScore !== null ? workspace.profile.dgnlScore : 'Chưa có'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8]">
                  <div className="text-xs font-medium text-[#5F786D]">ĐGTD (TSA/100)</div>
                  <div className="font-mono-num text-lg font-extrabold text-[#13241E] mt-0.5">
                    {workspace.profile.dgtdScore !== null ? workspace.profile.dgtdScore : 'Chưa có'}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6EFE8] space-y-1">
                <div className="text-xs font-medium text-[#5F786D]">Các môn học thế mạnh</div>
                <p className="text-sm font-bold text-[#B45309]">
                  {workspace.profile.strongSubjects.length > 0
                    ? workspace.profile.strongSubjects.join(' · ')
                    : 'Chưa chọn môn thế mạnh'}
                </p>
              </div>
            </section>

            <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#13241E]">
                <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <h2>Chứng chỉ hiện có & Thông tin còn thiếu</h2>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center justify-between gap-2">
                  <span className="text-[#5F786D]">Ngoại ngữ (IELTS / Khác)</span>
                  <span className="font-mono-num font-bold text-[#B45309] text-right">
                    {workspace.profile.ieltsScore
                      ? `IELTS ${workspace.profile.ieltsScore} (${workspace.profile.ieltsOrigin === 'actual' ? 'Thực tế' : 'Dự kiến'})`
                      : workspace.profile.otherLanguageCert || 'Chưa có'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center justify-between gap-2">
                  <span className="text-[#5F786D]">Chứng chỉ QT / Giải thưởng</span>
                  <span className="font-semibold text-[#13241E] text-right">
                    {workspace.profile.satScore ? `SAT ${workspace.profile.satScore} · ` : ''}
                    {workspace.profile.internationalCerts.length > 0
                      ? `${workspace.profile.internationalCerts.join(', ')} `
                      : ''}
                    {workspace.profile.awards.length > 0
                      ? workspace.profile.awards.join(', ')
                      : workspace.profile.internationalCerts.length === 0 && !workspace.profile.satScore
                        ? 'Chưa ghi nhận'
                        : ''}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6EFE8] space-y-2">
                <div className="text-xs font-bold text-[#B45309] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Thông tin còn thiếu cần bổ sung ({completeness.missingItems.length})</span>
                </div>
                {completeness.missingItems.length === 0 ? (
                  <p className="text-xs text-[#15803D] font-medium">
                    Hồ sơ đã có đầy đủ dữ liệu nền tảng để Smart Method Matching phân tích chính xác.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {completeness.missingItems.map((m) => (
                      <li key={m.label} className="flex items-center justify-between text-xs">
                        <span className="text-[#3D574C]">• {m.label}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setWizardStep(m.stepIndex as 0 | 1 | 2 | 3);
                            setTab('wizard');
                          }}
                          className="text-[#EA580C] font-bold hover:underline whitespace-nowrap"
                        >
                          Bổ sung →
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>

          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0 mt-0.5">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#13241E]">
                    Định hướng nhóm ngành gợi ý từ hồ sơ
                  </h2>
                  <p className="text-xs text-[#5F786D] mt-0.5">
                    Chỉ mang tính tham khảo dựa trên môn thế mạnh và sở thích — bạn hoàn toàn chủ động quyết định.
                  </p>
                </div>
              </div>
              <span className="text-xs text-[#3D574C] px-3 py-1.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8]">
                Học phí đáp ứng: <strong className="text-[#B45309]">{workspace.profile.financialCondition}</strong>
              </span>
            </div>

            {suggestedGroups.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] text-xs sm:text-sm text-[#5F786D]">
                Hãy chọn thêm môn thế mạnh hoặc nhóm ngành yêu thích trong bước 2 & 4 để hệ thống gợi ý nhóm ngành phù hợp.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {suggestedGroups.map((g) => (
                  <div
                    key={g.name}
                    className="p-4 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] space-y-1.5"
                  >
                    <div className="text-sm font-bold text-[#13241E]">{g.name}</div>
                    <p className="text-xs text-[#4B6358]">{g.reason}</p>
                    <div className="text-xs text-[#15803D] font-semibold">
                      Ngành tiêu biểu: {g.majors.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E6EFE8]">
              <div className="text-xs text-[#3D574C]">
                Định hướng nghề:{' '}
                <strong className="text-[#13241E]">
                  {workspace.profile.careerDirection || 'Chưa làm trắc nghiệm'}
                </strong>{' '}
                · Đã lưu{' '}
                <strong className="text-[#B45309]">
                  {workspace.shortlistedMajorIds.length} ngành
                </strong>{' '}
                &{' '}
                <strong className="text-[#B45309]">
                  {workspace.shortlistedProgramIds.length} trường quan tâm
                </strong>
              </div>
              <button
                type="button"
                onClick={() => setTab('quiz')}
                className="px-3.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold whitespace-nowrap transition-colors"
              >
                {workspace.profile.surveyResult ? 'Làm lại trắc nghiệm →' : 'Làm trắc nghiệm ngay →'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB: QUIZ */}
      {tab === 'quiz' && (
        <CareerPreferenceQuiz
          variant="profile"
          onCompleteNavigateStrategy={() => setActiveNav('strategy')}
        />
      )}

      {/* TAB 2: 4-STEP PROFILE WIZARD */}
      {tab === 'wizard' && (
        <div className="bg-white border border-[#D7E3DA] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#E6EFE8] pb-3.5">
            {[
              '1. Thông tin cá nhân',
              '2. Năng lực học tập',
              '3. Chứng chỉ & Thành tích',
              '4. Sở thích & Điều kiện',
            ].map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setWizardStep(idx as 0 | 1 | 2 | 3)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  wizardStep === idx
                    ? 'bg-[#D97706] text-white'
                    : 'bg-[#F7FAF7] border border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {wizardStep === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-1">Họ và tên</label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  placeholder="Nhập họ tên (không bắt buộc nếu dùng thử)"
                  className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-1">Lớp đang học</label>
                <select
                  value={draft.grade}
                  onChange={(e) => setDraft({ ...draft, grade: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                >
                  <option value="Lớp 11">Lớp 11</option>
                  <option value="Lớp 12">Lớp 12</option>
                  <option value="Thí sinh tự do">Thí sinh tự do</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                  Năm dự kiến tốt nghiệp (Áp dụng Thông tư 95/2026)
                </label>
                <select
                  value={draft.graduationYear}
                  onChange={(e) =>
                    setDraft({ ...draft, graduationYear: Number(e.target.value) as 2026 | 2027 | 2028 })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                >
                  <option value={2026}>2026 (Tối đa 5 phương thức/trường)</option>
                  <option value={2027}>2027 (Tối đa 3 phương thức/chương trình)</option>
                  <option value={2028}>2028 (Tối đa 2 phương thức/chương trình)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                  Khu vực ưu tiên sinh sống
                </label>
                <div className="flex gap-2">
                  <select
                    value={draft.livingAreaPriority}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        livingAreaPriority: e.target.value as StudentProfile['livingAreaPriority'],
                      })
                    }
                    className="w-28 px-2.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="KV1">KV1</option>
                    <option value="KV2-NT">KV2-NT</option>
                    <option value="KV2">KV2</option>
                    <option value="KV3">KV3</option>
                  </select>
                  <input
                    type="text"
                    value={draft.livingProvince}
                    onChange={(e) => setDraft({ ...draft, livingProvince: e.target.value })}
                    placeholder="Tỉnh / Thành phố"
                    className="flex-1 px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#3D574C] mb-1.5">
                  Khu vực mong muốn học đại học
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Miền Bắc', 'Miền Trung', 'Miền Nam', 'Toàn quốc'] as const).map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setDraft({ ...draft, preferredRegion: reg })}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                        draft.preferredRegion === reg
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                      }`}
                    >
                      {reg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {wizardStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  { label: 'GPA Lớp 10 (tùy chọn)', key: 'gpa10' as const },
                  { label: 'GPA Lớp 11 (tùy chọn)', key: 'gpa11' as const },
                  { label: 'GPA Lớp 12 (tùy chọn)', key: 'gpa12' as const },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold text-[#3D574C] mb-1">{f.label}</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={draft[f.key] ?? ''}
                      placeholder="Bỏ qua nếu chưa có"
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          [f.key]: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono-num bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 p-4 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#3D574C]">Điểm THPT (thang 30)</label>
                    <select
                      value={draft.examScoreOrigin}
                      onChange={(e) =>
                        setDraft({ ...draft, examScoreOrigin: e.target.value as ScoreOrigin })
                      }
                      className="text-[11px] font-bold text-[#B45309] bg-transparent"
                    >
                      <option value="estimated">Dự kiến</option>
                      <option value="actual">Thi thử / Thực tế</option>
                    </select>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="30"
                    value={draft.estimatedExamScore ?? ''}
                    placeholder="Ví dụ: 26.5"
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        estimatedExamScore: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#3D574C]">Điểm ĐGNL (nếu có)</label>
                    <select
                      value={draft.dgnlSystem}
                      onChange={(e) =>
                        setDraft({ ...draft, dgnlSystem: e.target.value as 'HCM_1200' | 'HN_150' })
                      }
                      className="text-[11px] font-bold text-[#B45309] bg-transparent"
                    >
                      <option value="HCM_1200">ĐHQG-HCM (/1200)</option>
                      <option value="HN_150">HSA ĐHQG-HN (/150)</option>
                    </select>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      value={draft.dgnlScore ?? ''}
                      placeholder="Bỏ trống nếu chưa thi"
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          dgnlScore: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      className="flex-1 px-3 py-2 text-sm font-mono-num bg-white border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                    />
                    <select
                      value={draft.dgnlOrigin}
                      onChange={(e) => setDraft({ ...draft, dgnlOrigin: e.target.value as ScoreOrigin })}
                      className="px-2 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg"
                    >
                      <option value="estimated">Dự kiến</option>
                      <option value="actual">Thực tế</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#3D574C]">Điểm ĐGTD TSA (/100)</label>
                    <select
                      value={draft.dgtdOrigin}
                      onChange={(e) => setDraft({ ...draft, dgtdOrigin: e.target.value as ScoreOrigin })}
                      className="text-[11px] font-bold text-[#B45309] bg-transparent"
                    >
                      <option value="estimated">Dự kiến</option>
                      <option value="actual">Thực tế</option>
                    </select>
                  </div>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="100"
                    value={draft.dgtdScore ?? ''}
                    placeholder="Bỏ trống nếu chưa thi"
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        dgtdScore: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-2">
                  Các môn học thế mạnh
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((subj) => {
                    const active = draft.strongSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleArr('strongSubjects', subj)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#D97706] border-[#D97706] text-white'
                            : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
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

          {wizardStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[#3D574C]">Điểm IELTS (nếu có)</label>
                    <select
                      value={draft.ieltsOrigin}
                      onChange={(e) => setDraft({ ...draft, ieltsOrigin: e.target.value as ScoreOrigin })}
                      className="text-[11px] font-bold text-[#B45309] bg-transparent"
                    >
                      <option value="actual">Thực tế</option>
                      <option value="estimated">Mục tiêu/Dự kiến</option>
                    </select>
                  </div>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    value={draft.ieltsScore ?? ''}
                    placeholder="Bỏ qua nếu chưa có"
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        ieltsScore: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono-num bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Ngoại ngữ khác (Đức/Hàn/Nhật/Trung...)
                  </label>
                  <input
                    type="text"
                    value={draft.otherLanguageCert}
                    onChange={(e) => setDraft({ ...draft, otherLanguageCert: e.target.value })}
                    placeholder="HSK, JLPT, TOPIK, Goethe, DELF..."
                    className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Điểm SAT (nếu có, /1600)
                  </label>
                  <input
                    type="number"
                    min="400"
                    max="1600"
                    value={draft.satScore ?? ''}
                    placeholder="Ví dụ: 1380"
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        satScore: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono-num bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-2">
                  Giải thưởng học tập & Thành tích liên quan
                </label>
                <div className="flex flex-wrap gap-2">
                  {AWARD_OPTIONS.map((aw) => {
                    const active = draft.awards.includes(aw);
                    return (
                      <button
                        key={aw}
                        type="button"
                        onClick={() => toggleArr('awards', aw)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#D97706] border-[#D97706] text-white'
                            : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                        }`}
                      >
                        {aw}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {wizardStep === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-2">
                  Nhóm ngành yêu thích
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Công nghệ & Kỹ thuật',
                    'Kinh tế & Quản trị',
                    'Ngôn ngữ & Truyền thông',
                    'Khoa học Xã hội & Sức khỏe',
                  ].map((grp) => {
                    const active = draft.favoriteMajorGroups.includes(grp);
                    return (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => toggleArr('favoriteMajorGroups', grp)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#D97706] border-[#D97706] text-white'
                            : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                        }`}
                      >
                        {grp}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-2">
                  Mức học phí gia đình có thể đáp ứng
                </label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      '< 30 triệu/năm',
                      '30–50 triệu/năm',
                      '50–80 triệu/năm',
                      '> 80 triệu/năm',
                    ] as const
                  ).map((fee) => (
                    <button
                      key={fee}
                      type="button"
                      onClick={() => setDraft({ ...draft, financialCondition: fee })}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                        draft.financialCondition === fee
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                      }`}
                    >
                      {fee}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-2">
                  Sở thích & Kỹ năng nổi bật
                </label>
                <div className="flex flex-wrap gap-2">
                  {[...INTEREST_OPTIONS.slice(0, 5), ...SKILL_OPTIONS.slice(0, 4)].map((item) => {
                    const active = draft.interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleArr('interests', item)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#D97706] border-[#D97706] text-white'
                            : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                  Điều kiện và nguyện vọng cá nhân khác (tùy chọn)
                </label>
                <textarea
                  rows={2}
                  value={draft.personalConditionsNote}
                  onChange={(e) => setDraft({ ...draft, personalConditionsNote: e.target.value })}
                  placeholder="Ví dụ: Muốn học gần nhà, ưu tiên môi trường thực hành hoặc có học bổng..."
                  className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#E6EFE8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {wizardStep > 0 && (
                <button
                  type="button"
                  onClick={() => setWizardStep((wizardStep - 1) as 0 | 1 | 2 | 3)}
                  className="px-3.5 py-2 text-xs font-semibold border border-[#D7E3DA] bg-[#F7FAF7] rounded-lg text-[#3D574C] hover:text-[#13241E] inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay lại</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  wizardStep < 3 ? setWizardStep((wizardStep + 1) as 0 | 1 | 2 | 3) : saveDraftAndMove()
                }
                className="px-3.5 py-2 text-xs font-semibold text-[#5F786D] hover:text-[#13241E]"
              >
                Bỏ qua phần chưa có
              </button>
            </div>

            <div className="flex items-center gap-2">
              {wizardStep < 3 ? (
                <button
                  type="button"
                  onClick={() => saveDraftAndMove((wizardStep + 1) as 0 | 1 | 2 | 3)}
                  className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  <span>Lưu & Tiếp tục</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => saveDraftAndMove()}
                  className="px-5 py-2 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Hoàn tất & Xem Hồ sơ</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHỈ SỐ HÀNH VI & NHẬT KÝ QUYẾT ĐỊNH */}
      {tab === 'journey' && (
        <div className="space-y-5">
          {/* Behavioral KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              {
                label: 'Phương án cân nhắc',
                value: `${workspace.shortlistedProgramIds.length + workspace.wishes.length}`,
              },
              {
                label: 'Thời gian tìm hiểu',
                value: `${decisionMinutes} phút`,
              },
              {
                label: 'Tần suất đổi lựa chọn',
                value: `${workspace.choiceChangeCount} lần`,
              },
              {
                label: 'Mức độ phân vân',
                value: `${workspace.overloadHistory[workspace.overloadHistory.length - 1]?.hesitation ?? 3}/5`,
              },
              {
                label: 'Mức độ tự tin',
                value: `${workspace.overloadHistory[workspace.overloadHistory.length - 1]?.confidence ?? 3}/5`,
              },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-[#D7E3DA] rounded-2xl p-4">
                <div className="text-xs font-medium text-[#5F786D]">{kpi.label}</div>
                <div className="font-mono-num text-xl font-extrabold mt-1 text-[#D97706]">{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Behavioral Line Chart */}
          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#13241E]">
                Biến động phân vân, tự tin và số phương án
              </h2>
              <p className="text-xs text-[#5F786D]">
                Chỉ số tự động cập nhật khi bạn ghi nhật ký quyết định bên dưới — không gắn nhãn hay chẩn đoán tâm lý.
              </p>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={workspace.overloadHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2EBE4" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#4B6358' }} stroke="#B8CCC0" />
                  <YAxis tick={{ fontSize: 11, fill: '#4B6358' }} stroke="#B8CCC0" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#D7E3DA',
                      borderRadius: '12px',
                      color: '#13241E',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: '#13241E' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#3D574C' }} />
                  <Line
                    type="monotone"
                    dataKey="hesitation"
                    name="Mức phân vân (1–5)"
                    stroke="#64748B"
                    strokeWidth={2.5}
                    dot={{ fill: '#64748B', r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="confidence"
                    name="Mức tự tin (1–5)"
                    stroke="#D97706"
                    strokeWidth={2.5}
                    dot={{ fill: '#D97706', r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="optionsCount"
                    name="Số phương án cân nhắc"
                    stroke="#15803D"
                    strokeWidth={2}
                    dot={{ fill: '#15803D', r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* INTEGRATED DECISION JOURNAL + BEHAVIORAL METRICS */}
          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-8.5 h-8.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0 mt-0.5">
                  <BookMarked className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#13241E]">
                    Nhật ký quyết định gắn chỉ số hành vi ({workspace.journalEntries.length})
                  </h2>
                  <p className="text-xs text-[#5F786D] mt-0.5">
                    Ghi lại lý do chọn hoặc loại bỏ một trường/phương thức kèm mức độ tự tin — mỗi lần ghi sẽ tự động cập nhật biểu đồ hành vi phía trên.
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleJournalSubmit}
              className="p-4 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <div className="md:col-span-4">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Chọn nhanh từ danh mục trường
                  </label>
                  <select
                    onChange={(e) => {
                      const p = programs.find((item) => item.id === e.target.value);
                      if (p) {
                        setJournalUni(p.universityShort);
                        setJournalMajor(p.majorName);
                        if (p.methods[0]) setJournalMethod(p.methods[0].methodLabel);
                      }
                    }}
                    defaultValue=""
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="">-- Chọn nhanh trường/ngành --</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.universityShort} — {p.majorName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Trường *
                  </label>
                  <input
                    type="text"
                    required
                    value={journalUni}
                    onChange={(e) => setJournalUni(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Ngành học *
                  </label>
                  <input
                    type="text"
                    required
                    value={journalMajor}
                    onChange={(e) => setJournalMajor(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Trạng thái
                  </label>
                  <select
                    value={journalStatus}
                    onChange={(e) => setJournalStatus(e.target.value as JournalEntry['status'])}
                    className="w-full px-2.5 py-2 text-xs font-semibold bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="Ưu tiên">Ưu tiên</option>
                    <option value="Đang cân nhắc">Đang cân nhắc</option>
                    <option value="Đã loại bỏ">Đã loại bỏ</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Phương thức xét tuyển
                  </label>
                  <input
                    type="text"
                    value={journalMethod}
                    onChange={(e) => setJournalMethod(e.target.value)}
                    placeholder="VD: Kết hợp IELTS + 2 môn"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Lý do chọn / giữ lại
                  </label>
                  <input
                    type="text"
                    value={journalReasonChosen}
                    onChange={(e) => setJournalReasonChosen(e.target.value)}
                    placeholder="VD: Tận dụng IELTS 6.5 & Toán thế mạnh"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Lý do loại / yếu tố cân nhắc
                  </label>
                  <input
                    type="text"
                    value={journalReasonEliminated}
                    onChange={(e) => setJournalReasonEliminated(e.target.value)}
                    placeholder="VD: Học phí cao hoặc bỏ bớt kỳ thi"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-[#3D574C]">Phân vân:</span>
                    <span className="font-mono-num font-bold text-[#B45309]">{hesitationLevel}/5</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={hesitationLevel}
                      onChange={(e) => setHesitationLevel(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                      className="w-20 accent-[#D97706]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-[#3D574C]">Tự tin:</span>
                    <span className="font-mono-num font-bold text-[#15803D]">{confidenceLevel}/5</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={confidenceLevel}
                      onChange={(e) => setConfidenceLevel(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                      className="w-20 accent-[#15803D]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ghi nhật ký & Cập nhật chỉ số</span>
                </button>
              </div>
            </form>

            {journalNotice && (
              <div className="p-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#15803D]">
                {journalNotice}
              </div>
            )}

            {workspace.journalEntries.length === 0 ? (
              <p className="text-xs text-[#5F786D] italic">
                Chưa có mục nhật ký quyết định nào. Hãy ghi lại bước cân nhắc đầu tiên của bạn phía trên.
              </p>
            ) : (
              <div className="space-y-2.5">
                {workspace.journalEntries.map((entry) => (
                  <article
                    key={entry.id}
                    className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-extrabold uppercase tracking-wider ${
                            entry.status === 'Ưu tiên'
                              ? 'text-[#15803D]'
                              : entry.status === 'Đã loại bỏ'
                                ? 'text-[#B91C1C]'
                                : 'text-[#B45309]'
                          }`}
                        >
                          {entry.status}
                        </span>
                        <span className="text-[#8FA99B]">·</span>
                        <span className="font-bold text-[#13241E]">
                          {entry.universityName} — {entry.majorName}
                        </span>
                        <span className="text-[#8FA99B]">·</span>
                        <span className="font-mono-num text-[11px] text-[#5F786D]">
                          {new Date(entry.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      <div className="text-xs text-[#3D574C]">
                        Phương thức: <strong>{entry.methodLabel}</strong> ·{' '}
                        <span className="font-mono-num text-[#B45309] font-semibold">
                          Phân vân {entry.hesitationLevel}/5
                        </span>{' '}
                        ·{' '}
                        <span className="font-mono-num text-[#15803D] font-semibold">
                          Tự tin {entry.confidenceLevel}/5
                        </span>
                      </div>
                      {entry.reasonChosen && (
                        <div className="text-xs text-[#3D574C]">
                          <strong className="text-[#13241E]">Ghi chú:</strong> {entry.reasonChosen}
                          {entry.reasonEliminated ? ` · Loại/Lưu ý: ${entry.reasonEliminated}` : ''}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteJournalEntry(entry.id)}
                      aria-label="Xóa nhật ký"
                      className="p-1.5 rounded-lg text-[#5F786D] hover:text-[#B91C1C] hover:bg-white shrink-0 self-end sm:self-start"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Behavioral Self-Assessment Survey + Consent */}
          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#13241E]">
                    Gửi phiếu đánh giá hành vi cho Tổ tâm lý học đường
                  </h2>
                  <p className="text-xs text-[#5F786D] mt-0.5">
                    Dữ liệu chỉ được tổng hợp ẩn danh cho tổ tư vấn học đường khi bạn đồng ý bên dưới.
                  </p>
                </div>
              </div>
              {workspace.personalSurveySubmissions.length > 0 && (
                <button
                  type="button"
                  onClick={clearPersonalSurveyData}
                  className="text-xs font-semibold text-[#B91C1C] hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa dữ liệu khảo sát cá nhân</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSurveySubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Đợt khảo sát</label>
                  <select
                    value={surveyWaveId}
                    onChange={(e) => setSurveyWaveId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  >
                    {surveyWaves.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Giai đoạn</label>
                  <select
                    value={surveyPhase}
                    onChange={(e) =>
                      setSurveyPhase(e.target.value as 'Trước sử dụng' | 'Sau sử dụng')
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="Trước sử dụng">Trước sử dụng Smart UniChoice</option>
                    <option value="Sau sử dụng">Sau sử dụng Smart UniChoice</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Mức độ phân vân: <span className="font-mono-num text-[#B45309]">{hesitationLevel}/5</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={hesitationLevel}
                    onChange={(e) => setHesitationLevel(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                    className="w-full accent-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Mức độ tự tin: <span className="font-mono-num text-[#15803D]">{confidenceLevel}/5</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={confidenceLevel}
                    onChange={(e) => setConfidenceLevel(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                    className="w-full accent-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Hài lòng phục vụ: <span className="font-mono-num text-[#B45309]">{serviceSatisfaction}/5</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={serviceSatisfaction}
                    onChange={(e) => setServiceSatisfaction(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                    className="w-full accent-[#D97706]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Điểm băn khoăn lớn nhất (nếu có)
                  </label>
                  <input
                    type="text"
                    value={confusionArea}
                    onChange={(e) => setConfusionArea(e.target.value)}
                    placeholder="Ví dụ: Chọn giữa phương thức IELTS và THPT..."
                    className="w-full px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                    Ghi chú tự đánh giá ngắn
                  </label>
                  <input
                    type="text"
                    value={selfNote}
                    onChange={(e) => setSelfNote(e.target.value)}
                    placeholder="Cảm nhận về quá trình thu hẹp phương án..."
                    className="w-full px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] cursor-pointer text-xs text-[#3D574C]">
                <input
                  type="checkbox"
                  checked={needsPsychSupport}
                  onChange={(e) => setNeedsPsychSupport(e.target.checked)}
                  className="accent-[#EA580C]"
                />
                <HeartPulse className="w-4 h-4 text-[#EA580C] shrink-0" />
                <span>
                  <strong className="text-[#13241E]">Cần Tổ tâm lý học đường hỗ trợ thêm:</strong> Đánh dấu để thầy cô ưu tiên liên hệ đồng hành hướng nghiệp.
                </span>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/35 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => {
                    setConsentChecked(e.target.checked);
                    setSurveyConsent(e.target.checked);
                  }}
                  className="mt-0.5 accent-[#D97706]"
                />
                <span className="text-xs text-[#3D574C] leading-relaxed">
                  <strong className="text-[#13241E]">Đồng ý cung cấp dữ liệu ẩn danh:</strong> Tôi hiểu rằng 5 chỉ số hành vi, chỉ số phục vụ và câu trả lời khảo sát chỉ phục vụ nghiên cứu khoa học kỹ thuật & hỗ trợ Tổ tâm lý học đường (không công khai danh tính, không chẩn đoán tâm lý).
                </span>
              </label>

              {surveyFeedback && (
                <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#15803D]">
                  {surveyFeedback}
                </div>
              )}

              <button
                type="submit"
                className="px-4 py-2 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl transition-colors"
              >
                Lưu bản tự đánh giá hành vi
              </button>
            </form>
          </section>

          {/* Saved Test & Service Check-ins + Instant Export */}
          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#13241E]">
                    Lịch sử phiếu test & Chỉ số phục vụ đã lưu ({workspace.personalSurveySubmissions.length})
                  </h2>
                  <p className="text-xs text-[#5F786D] mt-0.5">
                    Xuất trực tiếp dữ liệu các lần test định hướng & tự đánh giá để gửi cho Tổ tâm lý học đường.
                  </p>
                </div>
              </div>

              {workspace.personalSurveySubmissions.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportStudentTestReport('xlsx', workspace.personalSurveySubmissions, surveyWaves, {
                        studentLabel: workspace.personalSurveySubmissions[0]?.participantCode || 'HS',
                        purpose: 'Hồ sơ chỉ số phục vụ & kết quả test gửi Tổ tâm lý học đường',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl whitespace-nowrap"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Xuất Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportStudentTestReport('csv', workspace.personalSurveySubmissions, surveyWaves, {
                        studentLabel: workspace.personalSurveySubmissions[0]?.participantCode || 'HS',
                        purpose: 'Hồ sơ chỉ số phục vụ & kết quả test gửi Tổ tâm lý học đường',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7FAF7] border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] text-xs font-bold rounded-xl whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportStudentTestReport('pdf', workspace.personalSurveySubmissions, surveyWaves, {
                        studentLabel: workspace.personalSurveySubmissions[0]?.participantCode || 'HS',
                        purpose: 'Hồ sơ chỉ số phục vụ & kết quả test gửi Tổ tâm lý học đường',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7FAF7] border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] text-xs font-bold rounded-xl whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#EA580C]" />
                    <span>Xuất PDF</span>
                  </button>
                </div>
              )}
            </div>

            {workspace.personalSurveySubmissions.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#F7FAF7] border border-dashed border-[#B8CCC0] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#3D574C]">
                  Chưa có phiếu test hoặc đánh giá hành vi nào được lưu. Làm trắc nghiệm định hướng hoặc điền biểu mẫu phía trên để tạo dữ liệu xuất cho Tổ tâm lý.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('quiz')}
                  className="px-3.5 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl whitespace-nowrap"
                >
                  Làm test định hướng →
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#D7E3DA] text-[#5F786D]">
                      <th className="py-2 px-2">Mã HS</th>
                      <th className="py-2 px-2">Nguồn</th>
                      <th className="py-2 px-2">Thời gian</th>
                      <th className="py-2 px-2 text-right">PA</th>
                      <th className="py-2 px-2 text-right">Phân vân</th>
                      <th className="py-2 px-2 text-right">Tự tin</th>
                      <th className="py-2 px-2 text-right">Hài lòng</th>
                      <th className="py-2 px-2">Hỗ trợ TL</th>
                      <th className="py-2 px-2 text-right">Tải PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workspace.personalSurveySubmissions.map((entry) => (
                      <tr key={entry.id} className="border-b border-[#E6EFE8] hover:bg-[#F7FAF7] text-[#13241E]">
                        <td className="py-2 px-2 font-mono-num font-bold text-[#B45309]">
                          {entry.participantCode}
                        </td>
                        <td className="py-2 px-2 text-[#3D574C]">
                          {getSourceLabel(entry.sourceType)}
                        </td>
                        <td className="py-2 px-2 font-mono-num text-[#5F786D]">
                          {new Date(entry.submittedAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="py-2 px-2 font-mono-num text-right">{entry.optionsConsidered}</td>
                        <td className="py-2 px-2 font-mono-num text-right">{entry.hesitationLevel}/5</td>
                        <td className="py-2 px-2 font-mono-num text-right">{entry.confidenceLevel}/5</td>
                        <td className="py-2 px-2 font-mono-num text-right">
                          {entry.serviceSatisfaction ? `${entry.serviceSatisfaction}/5` : '—'}
                        </td>
                        <td className="py-2 px-2">
                          <span
                            className={`font-semibold ${
                              entry.needsPsychologySupport ? 'text-[#C2410C]' : 'text-[#15803D]'
                            }`}
                          >
                            {entry.needsPsychologySupport ? 'Cần hỗ trợ' : 'Ổn định'}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              exportStudentTestReport('pdf', [entry], surveyWaves, {
                                studentLabel: entry.participantCode,
                                purpose: 'Phiếu chỉ số phục vụ gửi Tổ tâm lý học đường',
                              })
                            }
                            aria-label={`Xuất PDF ${entry.participantCode}`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F7FAF7] border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] font-semibold transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: ACCOUNT MANAGEMENT (clean, without fake notification checkboxes) */}
      {tab === 'account' && (
        <div className="bg-white border border-[#D7E3DA] rounded-2xl p-5 sm:p-6 space-y-5">
          {!activeAccount ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center mx-auto">
                <User className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#13241E]">Bạn đang ở chế độ chưa đăng nhập</h2>
              <p className="text-sm text-[#3D574C] max-w-md mx-auto">
                Đăng nhập hoặc tạo tài khoản cá nhân để đổi ảnh đại diện, bảo mật mật khẩu và lưu đồng bộ chiến lược xét tuyển riêng.
              </p>
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="px-5 py-2.5 bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-bold rounded-xl"
              >
                Đăng nhập / Tạo tài khoản
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h2 className="text-base font-bold text-[#13241E] flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </span>
                  <span>Thông tin tài khoản & Ảnh đại diện</span>
                </h2>
                <div className="flex items-center gap-4">
                  <div
                    style={{ backgroundColor: activeAccount.avatarColor || '#D97706' }}
                    className="w-15 h-15 rounded-2xl text-white font-bold text-xl flex items-center justify-center overflow-hidden shrink-0 border border-[#D7E3DA]"
                  >
                    {activeAccount.avatarUrl ? (
                      <img
                        src={activeAccount.avatarUrl}
                        alt={activeAccount.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      activeAccount.fullName.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {AVATAR_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateAccountProfile({ avatarColor: c, avatarUrl: undefined })}
                          style={{ backgroundColor: c }}
                          aria-label={`Chọn màu đại diện ${c}`}
                          className="w-6 h-6 rounded-full border-2 border-white shadow-xs"
                        />
                      ))}
                    </div>
                    <label className="inline-block text-xs font-bold text-[#B45309] cursor-pointer hover:underline">
                      Tải ảnh đại diện lên
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Họ và tên hiển thị</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={accName}
                      onChange={(e) => setAccName(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (accName.trim()) {
                          updateAccountProfile({ fullName: accName.trim() });
                          flashNotice('Đã cập nhật họ tên.');
                        }
                      }}
                      className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-lg"
                    >
                      Lưu tên
                    </button>
                  </div>
                </div>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <h2 className="text-base font-bold text-[#13241E] flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <span>Đổi mật khẩu tài khoản</span>
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    required
                    value={curPw}
                    onChange={(e) => setCurPw(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D574C] mb-1">Mật khẩu mới (≥ 4 ký tự)</label>
                  <input
                    type="password"
                    required
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                {pwMessage && (
                  <div
                    className={`p-3 rounded-lg text-xs font-medium border ${
                      pwMessage.ok
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#15803D]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                    }`}
                  >
                    {pwMessage.text}
                  </div>
                )}
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Cập nhật mật khẩu</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
