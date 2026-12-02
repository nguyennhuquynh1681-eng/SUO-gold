import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Clapperboard,
  Clock,
  Code2,
  Cog,
  Compass,
  Cpu,
  Download,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Heart,
  HeartPulse,
  Landmark,
  Languages,
  Laptop,
  Layers,
  MapPin,
  Palette,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  Scale,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Target,
  TrendingUp,
  UserCheck,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { MAJORS_CATALOG } from '../data/mockDataset';
import { exportStudentTestReport } from '../services/exportService';
import {
  AdmissionMethodCode,
  BehavioralSurveyEntry,
  MajorProgram,
  StudentProfile,
  SurveyAnswers,
  SurveyResult,
  UniversityProgram,
} from '../types';

interface CareerPreferenceQuizProps {
  variant?: 'dashboard' | 'profile';
  onDismiss?: () => void;
  onCompleteNavigateStrategy?: () => void;
}

const ACTIVITY_CARDS = [
  {
    value: 'logic',
    title: 'Công nghệ, AI & Lập trình',
    subtitle: 'Phần mềm, dữ liệu, thuật toán, giải quyết bài toán số',
    icon: Cpu,
    interestLabel: 'Lập trình & Công nghệ',
    groups: ['Công nghệ & Kỹ thuật'] as MajorProgram['group'][],
    careerText: 'Công nghệ thông tin & AI',
    skills: ['Tư duy phản biện', 'Tự học & Tìm tài liệu'],
  },
  {
    value: 'business',
    title: 'Kinh doanh, Tài chính & Thị trường',
    subtitle: 'Phân tích số liệu, đầu tư, marketing, thương mại điện tử',
    icon: TrendingUp,
    interestLabel: 'Kinh doanh & Thị trường',
    groups: ['Kinh tế & Quản trị'] as MajorProgram['group'][],
    careerText: 'Kinh tế số, Tài chính & Quản trị',
    skills: ['Tính toán định lượng', 'Thuyết trình'],
  },
  {
    value: 'language',
    title: 'Ngôn ngữ & Truyền thông',
    subtitle: 'Ngoại ngữ, báo chí, sáng tạo nội dung, quan hệ công chúng',
    icon: Globe,
    interestLabel: 'Ngôn ngữ & Giao tiếp quốc tế',
    groups: ['Ngôn ngữ & Truyền thông'] as MajorProgram['group'][],
    careerText: 'Ngôn ngữ & Truyền thông đa phương tiện',
    skills: ['Giao tiếp ngoại ngữ', 'Thuyết trình'],
  },
  {
    value: 'care',
    title: 'Y Dược, Sinh học & Sức khỏe',
    subtitle: 'Chăm sóc sức khỏe, xét nghiệm y sinh, dinh dưỡng, điều dưỡng',
    icon: HeartPulse,
    interestLabel: 'Hỗ trợ & Chăm sóc con người',
    groups: ['Khoa học Xã hội & Sức khỏe'] as MajorProgram['group'][],
    careerText: 'Y khoa & Khoa học sức khỏe',
    skills: ['Kiên nhẫn & Tỉ mỉ', 'Làm việc nhóm'],
  },
  {
    value: 'hands-on',
    title: 'Kỹ thuật, Cơ điện tử & Robot',
    subtitle: 'Thiết kế hệ thống, tự động hóa, bán dẫn, phòng lab thực hành',
    icon: Wrench,
    interestLabel: 'Nghiên cứu khoa học',
    groups: ['Công nghệ & Kỹ thuật'] as MajorProgram['group'][],
    careerText: 'Kỹ thuật Cơ điện tử & Tự động hóa',
    skills: ['Tính toán định lượng', 'Kiên nhẫn & Tỉ mỉ'],
  },
  {
    value: 'law-social',
    title: 'Luật, Hành chính & Quản trị công',
    subtitle: 'Pháp lý doanh nghiệp, đối ngoại, chính sách công, phân tích xã hội',
    icon: Scale,
    interestLabel: 'Giải quyết vấn đề logic',
    groups: ['Kinh tế & Quản trị', 'Khoa học Xã hội & Sức khỏe'] as MajorProgram['group'][],
    careerText: 'Luật Kinh tế & Hành chính',
    skills: ['Tư duy phản biện', 'Quản lý thời gian'],
  },
  {
    value: 'education',
    title: 'Sư phạm, Giáo dục & Tâm lý',
    subtitle: 'Giảng dạy, tâm lý học đường, khai vấn phát triển con người',
    icon: GraduationCap,
    interestLabel: 'Hỗ trợ & Chăm sóc con người',
    groups: ['Khoa học Xã hội & Sức khỏe', 'Ngôn ngữ & Truyền thông'] as MajorProgram['group'][],
    careerText: 'Tâm lý học & Giáo dục',
    skills: ['Làm việc nhóm', 'Thuyết trình'],
  },
  {
    value: 'design-art',
    title: 'Thiết kế, Kiến trúc & Sáng tạo số',
    subtitle: 'Đồ họa UI/UX, kiến trúc không gian, sản xuất đa phương tiện',
    icon: Palette,
    interestLabel: 'Thiết kế & Thẩm mỹ',
    groups: ['Ngôn ngữ & Truyền thông', 'Công nghệ & Kỹ thuật'] as MajorProgram['group'][],
    careerText: 'Thiết kế số & Truyền thông sáng tạo',
    skills: ['Tự học & Tìm tài liệu', 'Kiên nhẫn & Tỉ mỉ'],
  },
];

const LEARNING_STYLE_CARDS = [
  { value: 'project', title: 'Thực hành & Dự án thực tế', sub: 'Học qua làm sản phẩm, lab' },
  { value: 'structured', title: 'Hệ thống lý thuyết bài bản', sub: 'Nền tảng vững, lộ trình rõ' },
  { value: 'research', title: 'Nghiên cứu & Phân tích sâu', sub: 'Số liệu, thí nghiệm, học thuật' },
  { value: 'fieldwork', title: 'Giao tiếp & Trải nghiệm thực địa', sub: 'Thảo luận, sự kiện, kết nối' },
];

const SUBJECT_COMBO_CARDS = [
  { code: 'A00', subjects: 'Toán · Lý · Hóa', tag: 'Kỹ thuật · CNTT · Kinh tế' },
  { code: 'A01', subjects: 'Toán · Lý · Anh', tag: 'CNTT · Fintech · Tự động hóa' },
  { code: 'B00', subjects: 'Toán · Hóa · Sinh', tag: 'Y Dược · Công nghệ sinh học' },
  { code: 'C00', subjects: 'Văn · Sử · Địa', tag: 'Luật · Báo chí · Tâm lý · Sư phạm' },
  { code: 'D01', subjects: 'Toán · Văn · Anh', tag: 'Kinh tế · Ngôn ngữ · Truyền thông' },
  { code: 'D07', subjects: 'Toán · Hóa · Anh', tag: 'Kỹ thuật hóa · Kinh tế quốc tế' },
  { code: 'D14/D15', subjects: 'Văn · Sử/Địa · Anh', tag: 'Ngôn ngữ · Xã hội · Du lịch' },
  { code: 'ĐGNL/ĐGTD', subjects: 'HSA / V-ACT / TSA', tag: 'Xét tuyển kỳ thi đánh giá riêng' },
  { code: 'V/H', subjects: 'Toán/Văn + Vẽ Năng khiếu', tag: 'Kiến trúc · Thiết kế đồ họa' },
];

// ONLY International Certificates & Foreign Languages (IELTS, SAT/ACT, Chinese, Japanese, Korean, German/French...)
const INTL_CERT_CARDS = [
  {
    value: 'ielts-toefl',
    title: 'Tiếng Anh (IELTS / TOEFL)',
    sub: 'IELTS · TOEFL iBT · Cambridge',
    profileCert: 'IELTS / TOEFL',
    isOtherLang: false,
    icon: Globe,
  },
  {
    value: 'sat-act-ap',
    title: 'Chứng chỉ chuẩn hóa QT',
    sub: 'SAT · ACT · A-Level · AP · IB',
    profileCert: 'SAT / ACT / A-Level',
    isOtherLang: false,
    icon: Award,
  },
  {
    value: 'chinese-hsk',
    title: 'Tiếng Trung (HSK / TOCFL)',
    sub: 'HSK 4–6 · Xét tuyển & quy đổi',
    profileCert: 'Tiếng Trung HSK',
    isOtherLang: true,
    icon: Languages,
  },
  {
    value: 'japanese-jlpt',
    title: 'Tiếng Nhật (JLPT N3–N1)',
    sub: 'Năng lực Nhật ngữ · Du học & QT',
    profileCert: 'Tiếng Nhật JLPT',
    isOtherLang: true,
    icon: BookOpen,
  },
  {
    value: 'korean-topik',
    title: 'Tiếng Hàn (TOPIK 3–6)',
    sub: 'Ngôn ngữ Hàn & Kinh tế đối ngoại',
    profileCert: 'Tiếng Hàn TOPIK',
    isOtherLang: true,
    icon: Languages,
  },
  {
    value: 'german-french',
    title: 'Tiếng Đức / Pháp',
    sub: 'Goethe · TestDaF · DELF / DALF',
    profileCert: 'Tiếng Đức / Pháp',
    isOtherLang: true,
    icon: Globe,
  },
];

const ENV_CARDS = [
  { value: 'tech-desk', title: 'Công nghệ, AI & Dữ liệu', icon: Laptop },
  { value: 'dynamic-biz', title: 'Kinh doanh & Tài chính', icon: Briefcase },
  { value: 'studio', title: 'Sáng tạo, Thiết kế & QT', icon: Palette },
  { value: 'field-care', title: 'Bệnh viện / Lab / Trường học', icon: FlaskConical },
  { value: 'legal-org', title: 'Pháp lý & Tổ chức xã hội', icon: Scale },
  { value: 'engineering-plant', title: 'Nhà máy & Kỹ thuật hiện đại', icon: Cog },
];

const PRIORITY_CARDS = [
  { value: 'passion', title: 'Đúng đam mê & sở thích', icon: Heart },
  { value: 'stability', title: 'An toàn, điểm chuẩn vừa sức', icon: Shield },
  { value: 'growth', title: 'Việc làm rộng & thu nhập cao', icon: Rocket },
  { value: 'cost', title: 'Hợp học phí & gần gia đình', icon: Wallet },
  { value: 'scholarship', title: 'Săn học bổng / Chuẩn QT', icon: Award },
  { value: 'flexible', title: 'Nhiều phương thức dự phòng', icon: Layers },
];

const PREFERRED_METHOD_OPTIONS: {
  code: AdmissionMethodCode;
  title: string;
  desc: string;
}[] = [
  { code: 'THPT', title: 'Điểm thi THPT', desc: 'Xét theo tổ hợp 3 môn thi tốt nghiệp' },
  { code: 'HOC_BA', title: 'Xét học bạ THPT', desc: 'Tận dụng GPA 3 năm ổn định' },
  { code: 'KET_HOP', title: 'Kết hợp IELTS / SAT', desc: 'Cộng điểm hoặc quy đổi chứng chỉ QT' },
  { code: 'DGNL', title: 'ĐGNL (ĐHQG HN / HCM)', desc: 'Bài thi tổng hợp mở rộng cơ hội' },
  { code: 'DGTD', title: 'ĐGTD (TSA Bách khoa)', desc: 'Thế mạnh tư duy Toán · Đọc hiểu · KH' },
  { code: 'XET_TUYEN_THANG', title: 'Xét tuyển thẳng / HSG', desc: 'Giải Tỉnh/QG hoặc trường Chuyên' },
];

const MAJOR_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'it-cs': Code2,
  'digital-econ': ShoppingBag,
  'finance-banking': Landmark,
  'business-admin': Briefcase,
  'english-lang': Languages,
  'multimedia-comm': Clapperboard,
  mechatronics: Cog,
  psychology: Brain,
  'medicine-health': Stethoscope,
};

function buildSuggestedGroupsFromAnswers(
  answers: SurveyAnswers
): SurveyResult['suggestedGroups'] {
  const counts: Record<MajorProgram['group'], number> = {
    'Công nghệ & Kỹ thuật': 0,
    'Kinh tế & Quản trị': 0,
    'Ngôn ngữ & Truyền thông': 0,
    'Khoa học Xã hội & Sức khỏe': 0,
  };

  answers.favoriteActivities.forEach((act) => {
    const meta = ACTIVITY_CARDS.find((c) => c.value === act);
    if (meta) {
      meta.groups.forEach((g) => {
        counts[g] += 2;
      });
    }
  });

  const intlCerts = answers.preferredIntlCerts ?? [];
  if (
    intlCerts.some((c) =>
      ['ielts-toefl', 'chinese-hsk', 'japanese-jlpt', 'korean-topik', 'german-french'].includes(c)
    ) ||
    answers.coreStrength === 'verbal' ||
    answers.coreStrength === 'cert'
  ) {
    counts['Ngôn ngữ & Truyền thông'] += 2;
    counts['Kinh tế & Quản trị'] += 1;
  }
  if (intlCerts.includes('sat-act-ap')) {
    counts['Kinh tế & Quản trị'] += 2;
    counts['Công nghệ & Kỹ thuật'] += 1;
  }

  const combos = answers.preferredCombos ?? [];
  if (combos.includes('A00') || combos.includes('A01') || combos.includes('ĐGNL/ĐGTD')) {
    counts['Công nghệ & Kỹ thuật'] += 1;
  }
  if (combos.includes('D01') || combos.includes('D07')) {
    counts['Kinh tế & Quản trị'] += 1;
    counts['Ngôn ngữ & Truyền thông'] += 1;
  }
  if (combos.includes('B00') || combos.includes('C00')) {
    counts['Khoa học Xã hội & Sức khỏe'] += 2;
  }

  if (answers.workEnvironment === 'tech-desk' || answers.workEnvironment === 'engineering-plant') {
    counts['Công nghệ & Kỹ thuật'] += 2;
  }
  if (answers.workEnvironment === 'dynamic-biz' || answers.workEnvironment === 'legal-org') {
    counts['Kinh tế & Quản trị'] += 2;
  }
  if (answers.workEnvironment === 'studio') counts['Ngôn ngữ & Truyền thông'] += 2;
  if (answers.workEnvironment === 'field-care') counts['Khoa học Xã hội & Sức khỏe'] += 2;

  const sorted = (Object.entries(counts) as [MajorProgram['group'], number][])
    .sort((a, b) => b[1] - a[1])
    .filter(([, score]) => score > 0)
    .slice(0, 2);

  const fallback: MajorProgram['group'][] =
    sorted.length > 0 ? sorted.map(([g]) => g) : ['Công nghệ & Kỹ thuật', 'Kinh tế & Quản trị'];

  const reasons: Record<MajorProgram['group'], { reason: string; skills: string[] }> = {
    'Công nghệ & Kỹ thuật': {
      reason: 'Hợp tư duy logic, hệ thống, tổ hợp tự nhiên và thực hành kỹ thuật.',
      skills: ['Giải thuật & Logic', 'Đọc tài liệu tiếng Anh'],
    },
    'Kinh tế & Quản trị': {
      reason: 'Hợp phân tích số liệu, thị trường, pháp lý và kết nối đối tác.',
      skills: ['Phân tích số liệu', 'Thuyết trình'],
    },
    'Ngôn ngữ & Truyền thông': {
      reason: 'Phát huy ngoại ngữ, chứng chỉ quốc tế, sáng tạo nội dung và giao tiếp toàn cầu.',
      skills: ['Ngoại ngữ', 'Xây dựng Portfolio'],
    },
    'Khoa học Xã hội & Sức khỏe': {
      reason: 'Hợp nghiên cứu con người, giáo dục, tâm lý và chăm sóc sức khỏe.',
      skills: ['Quan sát khoa học', 'Kiên trì dài hạn'],
    },
  };

  return fallback.map((groupName) => ({
    groupName,
    reason: reasons[groupName].reason,
    skillsToDevelop: reasons[groupName].skills,
    recommendedMajorIds: MAJORS_CATALOG.filter((m) => m.group === groupName).map((m) => m.id),
  }));
}

function QuestionSpotlight({
  badge,
  title,
  hint,
}: {
  badge: string;
  title: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl bg-[#FFFBEB] border border-[#F59E0B]/45 p-3.5 sm:p-4 flex items-start gap-3">
      <div className="px-2.5 py-1 rounded-lg bg-[#EA580C] text-white text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0 mt-0.5">
        {badge}
      </div>
      <div className="min-w-0">
        <h3 className="font-display text-base sm:text-lg font-bold text-[#13241E] leading-snug">
          {title}
        </h3>
        <p className="text-xs sm:text-sm font-medium text-[#4B6358] mt-0.5">{hint}</p>
      </div>
    </div>
  );
}

export function CareerPreferenceQuiz({
  onDismiss,
  onCompleteNavigateStrategy,
}: CareerPreferenceQuizProps) {
  const {
    activeAccount,
    workspace,
    programs,
    surveyWaves,
    applyQuizPreferences,
    addCustomProgram,
    submitBehavioralSurvey,
    setActiveNav,
    setStrategySelectedProgramId,
    setQuizFocusSummary,
  } = useWorkspace();

  if (!workspace) return null;

  const existingSurvey = workspace.profile.surveyResult;
  // Steps: 0..4 (5 interactive steps), 5 = Saved Summary & Psychology Export View
  const [quizStep, setQuizStep] = useState<0 | 1 | 2 | 3 | 4 | 5>(() =>
    existingSurvey ? 5 : 0
  );
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  // Live test measurement
  const [testStartedAt, setTestStartedAt] = useState<number>(() => Date.now());
  const [measuredDurationSec, setMeasuredDurationSec] = useState<number>(() =>
    workspace.personalSurveySubmissions.find((s) => s.sourceType === 'career-test')?.testDurationSeconds ?? 0
  );
  const [testChangesCount, setTestChangesCount] = useState<number>(0);

  // School Psychology & Service Metrics
  const [hesitationLevel, setHesitationLevel] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [confidenceLevel, setConfidenceLevel] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [serviceSatisfaction, setServiceSatisfaction] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [needsPsychSupport, setNeedsPsychSupport] = useState<boolean>(false);
  const [confusionNote, setConfusionNote] = useState<string>('');
  const [psychConsent, setPsychConsent] = useState<boolean>(true);
  const [savedEntry, setSavedEntry] = useState<BehavioralSurveyEntry | null>(
    () => workspace.personalSurveySubmissions.find((s) => s.sourceType === 'career-test') ?? null
  );
  const [actionNotice, setActionNotice] = useState<string>('');

  const [answers, setAnswers] = useState<SurveyAnswers>(() => {
    const initialIntl =
      existingSurvey?.answers.preferredIntlCerts ??
      (workspace.profile.ieltsScore ? ['ielts-toefl'] : []);
    return {
      favoriteActivities: existingSurvey?.answers.favoriteActivities ?? [],
      learningStyle: existingSurvey?.answers.learningStyle ?? 'project',
      coreStrength: existingSurvey?.answers.coreStrength ?? (initialIntl[0] || 'ielts-toefl'),
      preferredIntlCerts: initialIntl,
      customIntlCertText:
        existingSurvey?.answers.customIntlCertText ?? workspace.profile.otherLanguageCert ?? '',
      workEnvironment: existingSurvey?.answers.workEnvironment ?? 'tech-desk',
      priorityFactor: existingSurvey?.answers.priorityFactor ?? 'passion',
      preferredCombos:
        existingSurvey?.answers.preferredCombos ?? workspace.profile.preferredCombos ?? ['A01'],
      customComboText: existingSurvey?.answers.customComboText ?? '',
      preferredMethods:
        existingSurvey?.answers.preferredMethods ??
        workspace.profile.preferredMethodCodes ?? ['THPT', 'HOC_BA'],
    };
  });

  const [preferredRegion, setPreferredRegion] = useState<StudentProfile['preferredRegion']>(
    workspace.profile.preferredRegion || 'Toàn quốc'
  );
  const [financialCondition, setFinancialCondition] = useState<StudentProfile['financialCondition']>(
    workspace.profile.financialCondition || '30–50 triệu/năm'
  );
  const [selectedMajorIds, setSelectedMajorIds] = useState<string[]>(
    workspace.shortlistedMajorIds
  );
  const [selectedProgramIds, setSelectedProgramIds] = useState<string[]>(
    workspace.shortlistedProgramIds
  );

  // Custom Major input in Step 4
  const [customMajorInput, setCustomMajorInput] = useState('');
  const [customMajorsList, setCustomMajorsList] = useState<string[]>([]);

  // Custom University & Major entry in Step 5
  const [customUniName, setCustomUniName] = useState('');
  const [customMajorName, setCustomMajorName] = useState('');
  const [customUniRegion, setCustomUniRegion] = useState<'Miền Bắc' | 'Miền Trung' | 'Miền Nam'>(
    workspace.profile.preferredRegion === 'Miền Trung'
      ? 'Miền Trung'
      : workspace.profile.preferredRegion === 'Miền Nam'
        ? 'Miền Nam'
        : 'Miền Bắc'
  );
  const [customUniMethod, setCustomUniMethod] = useState<AdmissionMethodCode>('THPT');
  const [customUniCutoff, setCustomUniCutoff] = useState('24.5');
  const [lastAddedCustomProgramId, setLastAddedCustomProgramId] = useState<string | null>(null);
  const [customSchoolFeedback, setCustomSchoolFeedback] = useState('');

  const suggestedGroups = useMemo(() => buildSuggestedGroupsFromAnswers(answers), [answers]);
  const recommendedMajorIdSet = useMemo(() => {
    const ids = new Set<string>();
    suggestedGroups.forEach((g) => g.recommendedMajorIds.forEach((id) => ids.add(id)));
    return ids;
  }, [suggestedGroups]);

  const activeCombosList = useMemo(() => {
    const list = [...(answers.preferredCombos ?? [])];
    if (answers.customComboText?.trim()) {
      list.push(answers.customComboText.trim().toUpperCase());
    }
    return Array.from(new Set(list));
  }, [answers.preferredCombos, answers.customComboText]);

  const orderedPrograms = useMemo(() => {
    const scored = programs.map((p) => {
      let score = 0;
      if (p.isUserAdded) score += 20;
      if (selectedProgramIds.includes(p.id)) score += 12;
      if (selectedMajorIds.includes(p.majorId)) score += 10;
      else if (recommendedMajorIdSet.has(p.majorId)) score += 5;
      if (preferredRegion === 'Toàn quốc' || p.region === preferredRegion) score += 4;
      const comboMatch = p.methods.some((m) =>
        m.subjectCombos.some((sc) =>
          activeCombosList.some((ac) => sc.toUpperCase().includes(ac.toUpperCase()))
        )
      );
      if (comboMatch) score += 6;
      return { program: p, score };
    });
    scored.sort((a, b) => b.score - a.score);
    const list = scored.map((s) => s.program);
    return showAllPrograms ? list : list.slice(0, 6);
  }, [
    programs,
    selectedMajorIds,
    recommendedMajorIdSet,
    preferredRegion,
    selectedProgramIds,
    activeCombosList,
    showAllPrograms,
  ]);

  const syncAnswersToProfile = (
    nextAnswers: SurveyAnswers,
    nextRegion: StudentProfile['preferredRegion'],
    nextFinancial: StudentProfile['financialCondition'],
    nextMajorIds: string[],
    nextProgramIds: string[],
    finalizeSurvey = false
  ) => {
    const nextGroups = buildSuggestedGroupsFromAnswers(nextAnswers);
    const interestLabels = Array.from(
      new Set(
        nextAnswers.favoriteActivities
          .map((a) => ACTIVITY_CARDS.find((c) => c.value === a)?.interestLabel)
          .filter((x): x is string => Boolean(x))
      )
    );
    const skillLabels = Array.from(
      new Set(
        nextAnswers.favoriteActivities.flatMap(
          (a) => ACTIVITY_CARDS.find((c) => c.value === a)?.skills ?? []
        )
      )
    );
    const careerDirection = [
      ...nextAnswers.favoriteActivities
        .map((a) => ACTIVITY_CARDS.find((c) => c.value === a)?.careerText)
        .filter(Boolean),
      ...customMajorsList,
    ]
      .slice(0, 2)
      .join(' · ');

    const chosenMajorGroups = Array.from(
      new Set([
        ...nextMajorIds
          .map((id) => MAJORS_CATALOG.find((m) => m.id === id)?.group)
          .filter((g): g is MajorProgram['group'] => Boolean(g)),
        ...nextGroups.map((g) => g.groupName),
      ])
    );

    const interestedUniIds = Array.from(
      new Set(
        nextProgramIds
          .map((pid) => programs.find((p) => p.id === pid)?.universityId)
          .filter((id): id is string => Boolean(id))
      )
    );

    const combosCombined = Array.from(
      new Set([
        ...(nextAnswers.preferredCombos ?? []),
        ...(nextAnswers.customComboText?.trim()
          ? [nextAnswers.customComboText.trim().toUpperCase()]
          : []),
      ])
    );

    const selectedIntlCards = (nextAnswers.preferredIntlCerts ?? [])
      .map((v) => INTL_CERT_CARDS.find((c) => c.value === v))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    const intlCertNames = Array.from(
      new Set([
        ...selectedIntlCards.map((c) => c.profileCert),
        ...(nextAnswers.customIntlCertText?.trim() ? [nextAnswers.customIntlCertText.trim()] : []),
      ])
    );

    const otherLangNames = Array.from(
      new Set([
        ...selectedIntlCards.filter((c) => c.isOtherLang).map((c) => c.profileCert),
        ...(nextAnswers.customIntlCertText?.trim() ? [nextAnswers.customIntlCertText.trim()] : []),
      ])
    ).join(', ');

    const profilePatch: Partial<StudentProfile> = {
      preferredRegion: nextRegion,
      financialCondition: nextFinancial,
      preferredCombos: combosCombined,
      preferredMethodCodes: nextAnswers.preferredMethods ?? ['THPT', 'HOC_BA'],
      interests: interestLabels.length > 0 ? interestLabels : workspace.profile.interests,
      skills: skillLabels.length > 0 ? skillLabels : workspace.profile.skills,
      favoriteMajorGroups: chosenMajorGroups,
      interestedUniversityIds: interestedUniIds,
      careerDirection: careerDirection || nextGroups.map((g) => g.groupName).join(' · '),
      internationalCerts:
        intlCertNames.length > 0 ? intlCertNames : workspace.profile.internationalCerts,
      otherLanguageCert: otherLangNames || workspace.profile.otherLanguageCert,
    };

    const surveyPayload: SurveyResult | undefined = finalizeSurvey
      ? {
          completedAt: new Date().toISOString(),
          answers: nextAnswers,
          suggestedGroups: nextGroups,
        }
      : undefined;

    applyQuizPreferences({
      profilePatch,
      shortlistedMajorIds: nextMajorIds,
      shortlistedProgramIds: nextProgramIds,
      surveyResult: surveyPayload,
    });
  };

  const toggleActivity = (val: string) => {
    const nextActs = answers.favoriteActivities.includes(val)
      ? answers.favoriteActivities.filter((v) => v !== val)
      : [...answers.favoriteActivities, val];
    const nextAnswers = { ...answers, favoriteActivities: nextActs };
    setAnswers(nextAnswers);
    setTestChangesCount((c) => c + 1);
    setSavedEntry(null);
    syncAnswersToProfile(
      nextAnswers,
      preferredRegion,
      financialCondition,
      selectedMajorIds,
      selectedProgramIds,
      quizStep === 5
    );
  };

  const toggleCombo = (code: string) => {
    const current = answers.preferredCombos ?? [];
    const nextCombos = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    const nextAnswers = { ...answers, preferredCombos: nextCombos };
    setAnswers(nextAnswers);
    setTestChangesCount((c) => c + 1);
    setSavedEntry(null);
    syncAnswersToProfile(
      nextAnswers,
      preferredRegion,
      financialCondition,
      selectedMajorIds,
      selectedProgramIds,
      quizStep === 5
    );
  };

  const toggleIntlCert = (code: string) => {
    const current = answers.preferredIntlCerts ?? [];
    const nextCerts = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    const nextAnswers: SurveyAnswers = {
      ...answers,
      preferredIntlCerts: nextCerts,
      coreStrength: nextCerts[0] || answers.coreStrength,
    };
    setAnswers(nextAnswers);
    setTestChangesCount((c) => c + 1);
    setSavedEntry(null);
    syncAnswersToProfile(
      nextAnswers,
      preferredRegion,
      financialCondition,
      selectedMajorIds,
      selectedProgramIds,
      quizStep === 5
    );
  };

  const togglePreferredMethod = (code: AdmissionMethodCode) => {
    const current = answers.preferredMethods ?? [];
    const nextMethods = current.includes(code)
      ? current.filter((m) => m !== code)
      : [...current, code];
    const nextAnswers = { ...answers, preferredMethods: nextMethods };
    setAnswers(nextAnswers);
    setTestChangesCount((c) => c + 1);
    setSavedEntry(null);
    syncAnswersToProfile(
      nextAnswers,
      preferredRegion,
      financialCondition,
      selectedMajorIds,
      selectedProgramIds,
      quizStep === 5
    );
  };

  const updateSingleAnswer = (
    field:
      | 'learningStyle'
      | 'coreStrength'
      | 'workEnvironment'
      | 'priorityFactor'
      | 'customComboText'
      | 'customIntlCertText',
    val: string
  ) => {
    const nextAnswers = { ...answers, [field]: val };
    setAnswers(nextAnswers);
    setTestChangesCount((c) => c + 1);
    setSavedEntry(null);
    syncAnswersToProfile(
      nextAnswers,
      preferredRegion,
      financialCondition,
      selectedMajorIds,
      selectedProgramIds,
      quizStep === 5
    );
  };

  const toggleMajor = (majorId: string) => {
    const nextMajors = selectedMajorIds.includes(majorId)
      ? selectedMajorIds.filter((id) => id !== majorId)
      : [...selectedMajorIds, majorId];
    setSelectedMajorIds(nextMajors);
    setTestChangesCount((c) => c + 1);
    setSavedEntry(null);
    syncAnswersToProfile(
      answers,
      preferredRegion,
      financialCondition,
      nextMajors,
      selectedProgramIds,
      quizStep === 5
    );
  };

  const toggleProgram = (prog: UniversityProgram) => {
    const exists = selectedProgramIds.includes(prog.id);
    const nextProgs = exists
      ? selectedProgramIds.filter((id) => id !== prog.id)
      : [...selectedProgramIds, prog.id];
    const nextMajors =
      !exists && !selectedMajorIds.includes(prog.majorId)
        ? [...selectedMajorIds, prog.majorId]
        : selectedMajorIds;
    setSelectedProgramIds(nextProgs);
    setSelectedMajorIds(nextMajors);
    setTestChangesCount((c) => c + 1);
    setSavedEntry(null);
    syncAnswersToProfile(
      answers,
      preferredRegion,
      financialCondition,
      nextMajors,
      nextProgs,
      quizStep === 5
    );
  };

  const handleAddCustomUniversityFromQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUniName.trim() || !customMajorName.trim()) return;

    const idSlug = `custom-quiz-${Date.now()}`;
    const cutoffNum = Number(customUniCutoff);
    const hasCutoff = !Number.isNaN(cutoffNum) && cutoffNum > 0;
    const combosToUse = activeCombosList.length > 0 ? activeCombosList : ['A00', 'A01', 'D01'];
    const matchedGroup = suggestedGroups[0]?.groupName ?? 'Công nghệ & Kỹ thuật';
    const matchedMajorId =
      selectedMajorIds[0] ?? suggestedGroups[0]?.recommendedMajorIds[0] ?? 'it-cs';

    const methodLabels: Record<AdmissionMethodCode, string> = {
      THPT: 'Điểm thi tốt nghiệp THPT',
      HOC_BA: 'Xét học bạ THPT',
      DGNL: 'Đánh giá năng lực (ĐHQG)',
      DGTD: 'Đánh giá tư duy (TSA)',
      KET_HOP: 'Kết hợp IELTS / Chứng chỉ QT',
      CHUNG_CHI_QT: 'Chứng chỉ quốc tế (SAT/ACT)',
      XET_TUYEN_THANG: 'Xét tuyển thẳng / HSG',
      KHAC: 'Phương thức xét tuyển riêng',
    };

    const methodSpecs: UniversityProgram['methods'] = [
      {
        id: `${idSlug}-primary`,
        methodCode: customUniMethod,
        methodLabel: methodLabels[customUniMethod],
        scaleMax: customUniMethod === 'DGTD' ? 100 : customUniMethod === 'DGNL' ? 1200 : 30,
        hasOfficialFormula: customUniMethod !== 'XET_TUYEN_THANG',
        formulaType:
          customUniMethod === 'HOC_BA'
            ? 'gpa_x3'
            : customUniMethod === 'DGTD'
              ? 'dgtd_100'
              : customUniMethod === 'DGNL'
                ? 'dgnl_1200'
                : customUniMethod === 'KET_HOP'
                  ? 'ielts_2_subjects'
                  : 'sum_3',
        conversionFormulaText: `Xét theo tổ hợp ${combosToUse.join(', ')} do học sinh tự nhập từ trắc nghiệm.`,
        conditions: [`Tổ hợp ưu tiên: ${combosToUse.join(', ')}`],
        subjectCombos: combosToUse,
        minIeltsRequired: customUniMethod === 'KET_HOP' ? 5.5 : undefined,
        historicalCutoffs: hasCutoff
          ? [{ year: 2025, cutoff: cutoffNum, status: 'Tham khảo' }]
          : [],
        referenceCutoff: hasCutoff ? cutoffNum : null,
        competitivenessLevel: 'Trung bình',
        verificationStatus: 'Tham khảo',
        sourceName: 'Trường do học sinh tự nhập từ Trắc nghiệm',
        sourceUrl: 'https://thituyensinh.vn',
        lastUpdated: new Date().toLocaleDateString('vi-VN'),
      },
    ];

    if (customUniMethod !== 'HOC_BA') {
      methodSpecs.push({
        id: `${idSlug}-hocba`,
        methodCode: 'HOC_BA',
        methodLabel: 'Xét học bạ THPT (dự phòng)',
        scaleMax: 30,
        hasOfficialFormula: true,
        formulaType: 'gpa_x3',
        conversionFormulaText: 'GPA trung bình 3 năm × 3 (thang 30).',
        conditions: ['GPA trung bình ≥ 7.0'],
        subjectCombos: combosToUse,
        minGpaRequired: 7.0,
        historicalCutoffs: [],
        referenceCutoff: 24.0,
        competitivenessLevel: 'Ổn định',
        verificationStatus: 'Tham khảo',
        sourceName: 'Cấu hình dự phòng Smart UniChoice',
        sourceUrl: 'https://thituyensinh.vn',
        lastUpdated: new Date().toLocaleDateString('vi-VN'),
      });
    }
    if (customUniMethod !== 'THPT') {
      methodSpecs.push({
        id: `${idSlug}-thpt`,
        methodCode: 'THPT',
        methodLabel: 'Điểm thi tốt nghiệp THPT',
        scaleMax: 30,
        hasOfficialFormula: true,
        formulaType: 'sum_3',
        conversionFormulaText: 'Tổng điểm 3 môn tổ hợp + điểm ưu tiên.',
        conditions: [`Tổ hợp: ${combosToUse.join(', ')}`],
        subjectCombos: combosToUse,
        historicalCutoffs: hasCutoff
          ? [{ year: 2025, cutoff: cutoffNum, status: 'Tham khảo' }]
          : [],
        referenceCutoff: hasCutoff ? cutoffNum : 23.5,
        competitivenessLevel: 'Trung bình',
        verificationStatus: 'Tham khảo',
        sourceName: 'Cấu hình đối chiếu Smart UniChoice',
        sourceUrl: 'https://thituyensinh.vn',
        lastUpdated: new Date().toLocaleDateString('vi-VN'),
      });
    }

    const newProg: UniversityProgram = {
      id: idSlug,
      universityId: idSlug,
      universityName: customUniName.trim(),
      universityShort: customUniName.trim(),
      location: customUniRegion,
      region: customUniRegion,
      majorId: matchedMajorId,
      majorName: customMajorName.trim(),
      majorGroup: matchedGroup as MajorProgram['group'],
      tuitionRangeText: financialCondition,
      tuitionMillionAvg: 35,
      admissionYear: workspace.profile.graduationYear || 2026,
      admissionSchemeUrl: 'https://thituyensinh.vn',
      sourceName: 'Trường & ngành do học sinh tự nhập',
      lastUpdated: new Date().toLocaleDateString('vi-VN'),
      verificationStatus: 'Tham khảo',
      isUserAdded: true,
      methods: methodSpecs,
    };

    addCustomProgram(newProg);
    const nextProgs = [newProg.id, ...selectedProgramIds.filter((id) => id !== newProg.id)];
    setSelectedProgramIds(nextProgs);
    setLastAddedCustomProgramId(newProg.id);
    setCustomSchoolFeedback(
      `Đã thêm "${newProg.universityShort} — ${newProg.majorName}" và đánh dấu ưu tiên phân tích.`
    );
    syncAnswersToProfile(
      answers,
      preferredRegion,
      financialCondition,
      selectedMajorIds,
      nextProgs,
      quizStep === 5
    );
    setCustomUniName('');
    setCustomMajorName('');
  };

  const persistServiceMetricEntry = (
    overrideMajors?: string[],
    overridePrograms?: string[],
    overrideDurationSec?: number
  ): BehavioralSurveyEntry => {
    const openWaveId =
      surveyWaves.find((w) => w.status === 'Đang mở')?.id ??
      surveyWaves[0]?.id ??
      'wave-2026-post';
    const durationSec =
      overrideDurationSec && overrideDurationSec > 0
        ? overrideDurationSec
        : measuredDurationSec > 0
          ? measuredDurationSec
          : Math.max(15, Math.round((Date.now() - testStartedAt) / 1000));
    const majorsToUse = overrideMajors ?? selectedMajorIds;
    const progsToUse = overridePrograms ?? selectedProgramIds;

    const majorNames = [
      ...majorsToUse
        .map((id) => MAJORS_CATALOG.find((m) => m.id === id)?.name)
        .filter((n): n is string => Boolean(n)),
      ...customMajorsList,
    ];
    const uniShorts = Array.from(
      new Set(
        progsToUse
          .map((pid) => programs.find((p) => p.id === pid)?.universityShort)
          .filter((n): n is string => Boolean(n))
      )
    );
    const priorityLabel =
      PRIORITY_CARDS.find((p) => p.value === answers.priorityFactor)?.title ?? '';

    const created = submitBehavioralSurvey({
      waveId: openWaveId,
      grade: workspace.profile.grade || 'Lớp 12',
      phase: existingSurvey ? 'Sau sử dụng' : 'Trước sử dụng',
      consentGranted: psychConsent,
      optionsConsidered: majorsToUse.length + progsToUse.length + workspace.wishes.length,
      decisionMinutes: Math.max(1, Math.round(Math.max(workspace.decisionTimeSeconds, durationSec) / 60)),
      choiceChangesCount: testChangesCount + workspace.choiceChangeCount,
      hesitationLevel,
      confidenceLevel,
      topConfusionArea:
        confusionNote.trim() ||
        (needsPsychSupport
          ? 'Cần Tổ tâm lý học đường trao đổi thêm về định hướng ngành'
          : `Tổ hợp ${activeCombosList.join(', ') || 'linh hoạt'} · Đã chọn phương thức ưu tiên`),
      selfAssessmentNote: `Hài lòng phục vụ ${serviceSatisfaction}/5 · Thời gian test ${durationSec}s`,
      sourceType: 'career-test',
      testDurationSeconds: durationSec,
      serviceSatisfaction,
      needsPsychologySupport: needsPsychSupport,
      suggestedGroupNames: suggestedGroups.map((g) => g.groupName),
      selectedMajorNames: majorNames,
      selectedUniversityShorts: uniShorts,
      preferredRegion,
      financialCondition,
      priorityFactor: priorityLabel,
    });
    setSavedEntry(created);
    return created;
  };

  const handleFinishQuizAndGoToStrategy = () => {
    let finalMajors = selectedMajorIds;
    if (finalMajors.length === 0) {
      finalMajors = Array.from(recommendedMajorIdSet).slice(0, 2);
      setSelectedMajorIds(finalMajors);
    }

    let finalPrograms = selectedProgramIds;
    if (finalPrograms.length === 0 && orderedPrograms[0]) {
      finalPrograms = [orderedPrograms[0].id];
      setSelectedProgramIds(finalPrograms);
    }

    const focusProgramId =
      lastAddedCustomProgramId ||
      finalPrograms[0] ||
      orderedPrograms[0]?.id ||
      programs[0]?.id ||
      'hust::it-cs';

    const elapsedSec = Math.max(15, Math.round((Date.now() - testStartedAt) / 1000));
    setMeasuredDurationSec(elapsedSec);
    setActionNotice('');

    syncAnswersToProfile(
      answers,
      preferredRegion,
      financialCondition,
      finalMajors,
      finalPrograms,
      true
    );

    persistServiceMetricEntry(finalMajors, finalPrograms, elapsedSec);

    const addedCustomProg = lastAddedCustomProgramId
      ? programs.find((p) => p.id === lastAddedCustomProgramId)?.universityShort
      : undefined;

    setStrategySelectedProgramId(focusProgramId);
    setQuizFocusSummary({
      completedAt: new Date().toISOString(),
      focusProgramId,
      preferredCombos: activeCombosList,
      preferredMethods: answers.preferredMethods ?? ['THPT', 'HOC_BA'],
      suggestedGroups: suggestedGroups.map((g) => g.groupName),
      customSchoolAdded: addedCustomProg,
    });
    setQuizStep(5);

    if (onCompleteNavigateStrategy) {
      onCompleteNavigateStrategy();
    } else {
      setActiveNav('strategy');
    }
  };

  const handleSaveServiceMetrics = () => {
    const created = persistServiceMetricEntry();
    setActionNotice(
      psychConsent
        ? `Đã lưu phiếu ${created.participantCode} vào dữ liệu Tổ tâm lý học đường.`
        : `Đã lưu phiếu ${created.participantCode} trong hồ sơ cá nhân.`
    );
  };

  const handleQuickExportTest = (format: 'xlsx' | 'csv' | 'pdf') => {
    const entryToExport = savedEntry ?? persistServiceMetricEntry();
    exportStudentTestReport(format, [entryToExport], surveyWaves, {
      studentLabel: `${entryToExport.participantCode} (${workspace.profile.grade})`,
      purpose: 'Phiếu kết quả test định hướng & chỉ số phục vụ gửi Tổ tâm lý học đường',
    });
    setActionNotice(
      `Đã xuất tệp ${format.toUpperCase()} (${entryToExport.participantCode}) cho Tổ tâm lý học đường.`
    );
  };

  const stepsMeta = [
    { label: '1. Sở thích', icon: Sparkles },
    { label: '2. Tổ hợp & Ngoại ngữ', icon: Layers },
    { label: '3. Phương thức', icon: Target },
    { label: '4. Ngành học', icon: GraduationCap },
    { label: '5. Trường & Tự nhập', icon: Building2 },
  ];

  return (
    <section className="bg-white border border-[#D7E3DA] rounded-2xl overflow-hidden shadow-xs">
      {/* Deep Pine Header — Mệnh Mộc + Vàng Cam */}
      <div className="px-5 py-3.5 bg-[#132A24] text-[#F4F8F5] border-b border-[#23453B] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1D3E35] border border-[#F59E0B]/40 text-[#FBBF24] flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#F8FAF8]">
              {quizStep < 5
                ? 'Trắc nghiệm Định hướng & Tổ hợp Xét tuyển'
                : 'Kết quả Định hướng & Phiếu Chỉ số Phục vụ'}
            </h2>
            <p className="text-xs text-[#B7CEC2] font-medium">
              {quizStep < 5
                ? `Bước ${quizStep + 1}/5 · Tổ hợp: ${activeCombosList.join(', ') || 'Chưa chọn'} · Tự động đồng bộ vào Chiến lược`
                : `${selectedMajorIds.length} ngành · ${selectedProgramIds.length} trường · Tổ hợp ${activeCombosList.join(', ') || 'Linh hoạt'}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1D3E35] border border-[#F59E0B]/40 text-[#FBBF24] text-xs font-semibold whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tự động lưu</span>
          </span>
          {onDismiss && quizStep < 5 && (
            <button
              type="button"
              onClick={onDismiss}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#C6D9CE] hover:text-white hover:bg-[#1B3B32]"
            >
              Ẩn
            </button>
          )}
        </div>
      </div>

      {/* Golden-Orange 5-Step Stepper */}
      {quizStep < 5 && (
        <div className="px-5 pt-4">
          <div className="grid grid-cols-5 gap-2">
            {stepsMeta.map((s, idx) => {
              const Icon = s.icon;
              const isCurrent = quizStep === idx;
              const isDone = idx < quizStep;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setQuizStep(idx as 0 | 1 | 2 | 3 | 4)}
                  className={`p-2 rounded-xl border flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all ${
                    isCurrent
                      ? 'bg-[#D97706] border-[#D97706] text-white font-extrabold shadow-xs'
                      : isDone
                        ? 'bg-[#FFFBEB] border-[#F59E0B]/50 text-[#B45309]'
                        : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[11px] font-bold truncate hidden sm:inline">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="p-5 space-y-5">
        {/* STEP 1/5 */}
        {quizStep === 0 && (
          <div className="space-y-4">
            <QuestionSpotlight
              badge="Câu hỏi 1/5"
              title="Bạn hứng thú với nhóm hoạt động & lĩnh vực nào nhất?"
              hint="Chọn 1 hoặc nhiều lĩnh vực phản ánh đúng sở thích của bạn (càng chọn sát, gợi ý ngành càng chuẩn)."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {ACTIVITY_CARDS.map((card) => {
                const Icon = card.icon;
                const active = answers.favoriteActivities.includes(card.value);
                return (
                  <button
                    key={card.value}
                    type="button"
                    onClick={() => toggleActivity(card.value)}
                    className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                      active
                        ? 'bg-[#FFFBEB] border-[#D97706] ring-1 ring-[#D97706]/35'
                        : 'bg-[#F7FAF7] border-[#D7E3DA] hover:border-[#D97706]/60'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        active
                          ? 'bg-[#D97706] text-white'
                          : 'bg-white border border-[#D7E3DA] text-[#B45309]'
                      }`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-xs sm:text-sm font-bold text-[#13241E] leading-snug">
                          {card.title}
                        </span>
                        {active && <Check className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />}
                      </div>
                      <p className="text-[11px] text-[#4B6358] mt-1 leading-snug">{card.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Phong cách học tập giúp bạn tiếp thu tốt nhất:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {LEARNING_STYLE_CARDS.map((st) => {
                  const active = answers.learningStyle === st.value;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => updateSingleAnswer('learningStyle', st.value)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#13241E] hover:border-[#D97706]/60'
                      }`}
                    >
                      <div className="text-xs font-bold">{st.title}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#FEF3C7]' : 'text-[#5F786D]'
                        }`}
                      >
                        {st.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2/5: Subject Combinations & International Certs / Foreign Languages ONLY */}
        {quizStep === 1 && (
          <div className="space-y-5">
            <QuestionSpotlight
              badge="Câu hỏi 2/5"
              title="Tổ hợp xét tuyển & chứng chỉ quốc tế / ngoại ngữ nổi bật của bạn?"
              hint="Chọn tổ hợp xét tuyển dự kiến và các chứng chỉ quốc tế hoặc ngoại ngữ (Anh, Trung, Nhật, Hàn, Đức, Pháp...) bạn đang sở hữu hoặc ôn luyện."
            />

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  Tổ hợp xét tuyển dự kiến (chọn nhiều)
                </span>
                <span className="text-xs font-mono-num font-bold text-[#15803D]">
                  Đã chọn: {activeCombosList.join(', ') || 'Chưa chọn'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {SUBJECT_COMBO_CARDS.map((c) => {
                  const active = (answers.preferredCombos ?? []).includes(c.code);
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => toggleCombo(c.code)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#13241E] hover:border-[#D97706]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-num text-xs sm:text-sm font-extrabold">{c.code}</span>
                        {active && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <div
                        className={`text-[11px] font-bold mt-0.5 ${
                          active ? 'text-[#FEF3C7]' : 'text-[#3D574C]'
                        }`}
                      >
                        {c.subjects}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 truncate ${
                          active ? 'text-white/90' : 'text-[#5F786D]'
                        }`}
                      >
                        {c.tag}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                <label className="text-xs font-semibold text-[#3D574C] whitespace-nowrap">
                  Tổ hợp khác (nếu có):
                </label>
                <input
                  type="text"
                  value={answers.customComboText ?? ''}
                  onChange={(e) => updateSingleAnswer('customComboText', e.target.value)}
                  placeholder="VD: C01 (Văn-Toán-Lý), A02, D09, H01..."
                  className="flex-1 max-w-md px-3 py-2 text-xs font-medium bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>
            </div>

            {/* International Certificates & Other Foreign Languages ONLY */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  Điểm tựa học lực nổi bật (Chứng chỉ quốc tế & Ngoại ngữ khác)
                </span>
                <span className="text-xs font-mono-num font-bold text-[#B45309]">
                  {(answers.preferredIntlCerts ?? []).length} lựa chọn
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {INTL_CERT_CARDS.map((card) => {
                  const Icon = card.icon;
                  const active = (answers.preferredIntlCerts ?? []).includes(card.value);
                  return (
                    <button
                      key={card.value}
                      type="button"
                      onClick={() => toggleIntlCert(card.value)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                        active
                          ? 'bg-[#FFFBEB] border-[#D97706] ring-1 ring-[#D97706]/35 text-[#13241E]'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#13241E] hover:border-[#D97706]/60'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#D97706] text-white' : 'bg-white border border-[#D7E3DA] text-[#B45309]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <div className="text-xs font-bold truncate">{card.title}</div>
                          {active && <Check className="w-3.5 h-3.5 text-[#D97706] shrink-0" />}
                        </div>
                        <div className="text-[11px] text-[#5F786D] truncate">{card.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-0.5">
                <label className="text-xs font-semibold text-[#3D574C] whitespace-nowrap">
                  Chứng chỉ QT / Ngoại ngữ khác (nếu có):
                </label>
                <input
                  type="text"
                  value={answers.customIntlCertText ?? ''}
                  onChange={(e) => updateSingleAnswer('customIntlCertText', e.target.value)}
                  placeholder="VD: Tiếng Tây Ban Nha DELE B1, Tiếng Nga TORFL, MOS..."
                  className="flex-1 max-w-md px-3 py-2 text-xs font-medium bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Môi trường làm việc tương lai bạn muốn gắn bó:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ENV_CARDS.map((card) => {
                  const Icon = card.icon;
                  const active = answers.workEnvironment === card.value;
                  return (
                    <button
                      key={card.value}
                      type="button"
                      onClick={() => updateSingleAnswer('workEnvironment', card.value)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                        active
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#13241E] hover:border-[#D97706]/60'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#B45309]'}`} />
                      <span className="text-xs font-bold leading-snug">{card.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3/5 */}
        {quizStep === 2 && (
          <div className="space-y-5">
            <QuestionSpotlight
              badge="Câu hỏi 3/5"
              title="Bạn muốn ưu tiên phương thức xét tuyển & điều kiện nào?"
              hint="Hệ thống sẽ đánh dấu nổi bật các phương thức ưu tiên này khi phân tích chiến lược cho bạn."
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  Phương thức xét tuyển bạn muốn ưu tiên (chọn 1–3 phương thức)
                </span>
                <span className="text-xs font-mono-num font-bold text-[#15803D]">
                  {(answers.preferredMethods ?? []).length} phương thức
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {PREFERRED_METHOD_OPTIONS.map((m) => {
                  const active = (answers.preferredMethods ?? []).includes(m.code);
                  return (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => togglePreferredMethod(m.code)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                        active
                          ? 'bg-[#FFFBEB] border-[#D97706] ring-1 ring-[#D97706]/35'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] hover:border-[#D97706]/60'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-[#13241E]">{m.title}</div>
                        <div className="text-[11px] text-[#5F786D] mt-0.5">{m.desc}</div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          active ? 'bg-[#D97706] text-white' : 'bg-white border border-[#D7E3DA] text-[#8FA99B]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#3D574C] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#D97706]" />
                  <span>Khu vực muốn học</span>
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {(['Miền Bắc', 'Miền Trung', 'Miền Nam', 'Toàn quốc'] as const).map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => {
                        setPreferredRegion(reg);
                        syncAnswersToProfile(
                          answers,
                          reg,
                          financialCondition,
                          selectedMajorIds,
                          selectedProgramIds
                        );
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        preferredRegion === reg
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]/60'
                      }`}
                    >
                      {reg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#3D574C] flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-[#D97706]" />
                  <span>Học phí đáp ứng / năm</span>
                </h4>
                <div className="grid grid-cols-2 gap-2">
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
                      onClick={() => {
                        setFinancialCondition(fee);
                        syncAnswersToProfile(
                          answers,
                          preferredRegion,
                          fee,
                          selectedMajorIds,
                          selectedProgramIds
                        );
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        financialCondition === fee
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]/60'
                      }`}
                    >
                      {fee}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#3D574C]">
                Tiêu chí quan trọng nhất khi chốt chiến lược:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRIORITY_CARDS.map((p) => {
                  const Icon = p.icon;
                  const active = answers.priorityFactor === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => updateSingleAnswer('priorityFactor', p.value)}
                      className={`p-2.5 rounded-xl border text-left transition-colors flex items-center gap-2 ${
                        active
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#13241E] hover:border-[#D97706]/60'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#B45309]'}`} />
                      <span className="text-xs font-bold">{p.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4/5 */}
        {quizStep === 3 && (
          <div className="space-y-4">
            <QuestionSpotlight
              badge="Câu hỏi 4/5"
              title="Bạn muốn khám phá hoặc theo đuổi những ngành học nào?"
              hint="Ngành có đánh dấu vàng là gợi ý khớp với sở thích và tổ hợp xét tuyển bạn vừa chọn."
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Chọn ngành học mục tiêu
              </span>
              <span className="text-xs font-mono-num font-bold text-[#15803D]">
                {selectedMajorIds.length + customMajorsList.length} ngành đã chọn
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {MAJORS_CATALOG.map((m) => {
                const Icon = MAJOR_ICONS[m.id] ?? GraduationCap;
                const selected = selectedMajorIds.includes(m.id);
                const recommended = recommendedMajorIdSet.has(m.id);
                const comboFits = m.subjectCombos.some((sc) =>
                  activeCombosList.some((ac) => sc.toUpperCase().includes(ac.toUpperCase()))
                );
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMajor(m.id)}
                    className={`text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
                      selected
                        ? 'bg-[#FFFBEB] border-[#D97706] ring-1 ring-[#D97706]/35'
                        : recommended || comboFits
                          ? 'bg-[#F7FAF7] border-[#F59E0B]/50 hover:border-[#D97706]'
                          : 'bg-[#F7FAF7] border-[#D7E3DA] hover:border-[#D97706]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8.5 h-8.5 rounded-lg flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-[#D97706] text-white'
                            : recommended || comboFits
                              ? 'bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309]'
                              : 'bg-white border border-[#D7E3DA] text-[#5F786D]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-[#13241E] truncate">
                          {m.name}
                        </div>
                        <div className="text-[11px] text-[#5F786D] flex items-center gap-1.5 truncate">
                          <span>{m.subjectCombos.slice(0, 3).join('/')}</span>
                          {(recommended || comboFits) && (
                            <span className="text-[#B45309] font-bold">· Hợp tổ hợp</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Heart
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-[#EA580C] fill-[#EA580C]' : 'text-[#B8CCC0]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#D7E3DA] flex flex-col sm:flex-row sm:items-center gap-2.5">
              <span className="text-xs font-bold text-[#B45309] whitespace-nowrap">
                Ngành khác ngoài danh sách:
              </span>
              <input
                type="text"
                value={customMajorInput}
                onChange={(e) => setCustomMajorInput(e.target.value)}
                placeholder="VD: Logistics & Chuỗi cung ứng, Kiến trúc, Răng Hàm Mặt..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-lg focus:outline-none focus:border-[#D97706]"
              />
              <button
                type="button"
                onClick={() => {
                  const val = customMajorInput.trim();
                  if (!val) return;
                  if (!customMajorsList.includes(val)) {
                    setCustomMajorsList((prev) => [...prev, val]);
                  }
                  setCustomMajorInput('');
                }}
                className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ghi nhận ngành</span>
              </button>
            </div>
            {customMajorsList.length > 0 && (
              <div className="text-xs font-semibold text-[#15803D]">
                Ngành đã thêm: {customMajorsList.join(' · ')}
              </div>
            )}
          </div>
        )}

        {/* STEP 5/5 */}
        {quizStep === 4 && (
          <div className="space-y-4">
            <QuestionSpotlight
              badge="Câu hỏi 5/5"
              title="Chọn trường đại học mục tiêu hoặc tự nhập trường bạn muốn xét tuyển"
              hint="Nếu trường bạn dự định thi chưa có bên dưới, hãy nhập trực tiếp ở khung Tự nhập trường đại học."
            />

            {/* Custom University Input Box */}
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#F59E0B]/45 p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#13241E]">
                    Mục tự nhập trường đại học & ngành của bạn
                  </h4>
                  <p className="text-[11px] text-[#4B6358]">
                    Tự động áp dụng tổ hợp {activeCombosList.join(', ') || 'linh hoạt'} và đưa ngay sang trang Chiến lược phương thức ưu tiên
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleAddCustomUniversityFromQuiz}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end"
              >
                <div className="lg:col-span-4">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Tên trường đại học *
                  </label>
                  <input
                    type="text"
                    required
                    value={customUniName}
                    onChange={(e) => setCustomUniName(e.target.value)}
                    placeholder="VD: ĐH Luật Hà Nội / ĐH Y Dược..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Ngành muốn xét tuyển *
                  </label>
                  <input
                    type="text"
                    required
                    value={customMajorName}
                    onChange={(e) => setCustomMajorName(e.target.value)}
                    placeholder="VD: Luật Kinh tế / Dược học..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Phương thức chính
                  </label>
                  <select
                    value={customUniMethod}
                    onChange={(e) => setCustomUniMethod(e.target.value as AdmissionMethodCode)}
                    className="w-full px-2.5 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] rounded-xl focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="THPT">Thi THPT</option>
                    <option value="HOC_BA">Học bạ</option>
                    <option value="KET_HOP">Kết hợp IELTS</option>
                    <option value="DGNL">ĐGNL</option>
                    <option value="DGTD">ĐGTD (TSA)</option>
                  </select>
                </div>

                <div className="lg:col-span-1">
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    Chuẩn TK
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={customUniCutoff}
                    onChange={(e) => setCustomUniCutoff(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono-num bg-white border border-[#D7E3DA] text-[#13241E] rounded-xl focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-2 px-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm trường</span>
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#3D574C]">
                <span className="font-semibold">Khu vực trường tự nhập:</span>
                {(['Miền Bắc', 'Miền Trung', 'Miền Nam'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setCustomUniRegion(r)}
                    className={`px-2.5 py-1 rounded-lg font-bold border transition-colors ${
                      customUniRegion === r
                        ? 'bg-[#D97706] border-[#D97706] text-white'
                        : 'bg-white border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              {customSchoolFeedback && (
                <div className="p-2.5 rounded-xl bg-white border border-[#15803D]/35 text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{customSchoolFeedback}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Hoặc chọn từ danh sách trường gợi ý phù hợp
              </span>
              <span className="text-xs font-mono-num font-bold text-[#15803D]">
                {selectedProgramIds.length} trường đã lưu
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {orderedPrograms.map((p) => {
                const selected = selectedProgramIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleProgram(p)}
                    className={`text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-[#FFFBEB] border-[#D97706] ring-1 ring-[#D97706]/35'
                        : 'bg-[#F7FAF7] border-[#D7E3DA] hover:border-[#D97706]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8.5 h-8.5 rounded-lg flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-[#D97706] text-white'
                            : 'bg-white border border-[#D7E3DA] text-[#B45309]'
                        }`}
                      >
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#B45309] truncate">
                          {p.universityShort}
                          {p.isUserAdded ? ' · Tự nhập' : ''}
                        </div>
                        <div className="text-sm font-bold text-[#13241E] truncate">
                          {p.majorName}
                        </div>
                        <div className="text-[11px] text-[#5F786D] flex items-center gap-2">
                          <span className="inline-flex items-center gap-0.5">
                            <MapPin className="w-3 h-3" /> {p.region}
                          </span>
                          <span>· {p.methods.length} PT</span>
                        </div>
                      </div>
                    </div>
                    {selected ? (
                      <BookmarkCheck className="w-4 h-4 text-[#D97706] shrink-0" />
                    ) : (
                      <Bookmark className="w-4 h-4 text-[#B8CCC0] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {programs.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllPrograms((v) => !v)}
                className="text-xs font-bold text-[#B45309] hover:underline"
              >
                {showAllPrograms
                  ? 'Thu gọn gợi ý'
                  : `Xem tất cả ${programs.length} trường & ngành →`}
              </button>
            )}
          </div>
        )}

        {/* RESULT SUMMARY + SCHOOL PSYCHOLOGY SERVICE METRICS (Step 6) */}
        {quizStep === 5 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {suggestedGroups.map((g) => (
                <div
                  key={g.groupName}
                  className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 flex items-start gap-3"
                >
                  <div className="w-8.5 h-8.5 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#13241E]">{g.groupName}</div>
                    <p className="text-xs text-[#4B6358] mt-0.5">{g.reason}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Service Metrics & Psychology Export Panel */}
            <div className="rounded-2xl bg-[#F7FAF7] border border-[#D7E3DA] p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#13241E]">
                      Đo chỉ số phục vụ · Gửi Tổ tâm lý học đường
                    </h3>
                    <p className="text-[11px] text-[#5F786D]">
                      {savedEntry
                        ? `Mã phiếu ẩn danh: ${savedEntry.participantCode} · Đã ghi nhận`
                        : 'Đo tự động từ phiên test — lưu & xuất trực tiếp cho thầy cô tư vấn'}
                    </p>
                  </div>
                </div>
                {activeAccount?.role === 'teacher' && (
                  <button
                    type="button"
                    onClick={() => setActiveNav('survey-admin')}
                    className="text-xs font-bold text-[#B45309] hover:underline whitespace-nowrap"
                  >
                    Mở kho dữ liệu Tổ tâm lý →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 rounded-xl bg-white border border-[#E6EFE8] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#D97706] shrink-0" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#5F786D]">Thời gian test</div>
                    <div className="font-mono-num text-sm font-bold text-[#13241E]">
                      {measuredDurationSec > 0 ? `${measuredDurationSec}s` : 'Đang đo'}
                    </div>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#E6EFE8] flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#5F786D]">Đổi lựa chọn</div>
                    <div className="font-mono-num text-sm font-bold text-[#13241E]">
                      {testChangesCount + workspace.choiceChangeCount}
                    </div>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#E6EFE8] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#15803D] shrink-0" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#5F786D]">Phương án</div>
                    <div className="font-mono-num text-sm font-bold text-[#13241E]">
                      {selectedMajorIds.length + selectedProgramIds.length}
                    </div>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#E6EFE8] flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#5F786D]">Hài lòng</div>
                    <div className="font-mono-num text-sm font-bold text-[#13241E]">
                      {serviceSatisfaction}/5
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    label: 'Phân vân (1=Ít · 5=Rất nhiều)',
                    value: hesitationLevel,
                    onChange: (v: 1 | 2 | 3 | 4 | 5) => {
                      setHesitationLevel(v);
                      setSavedEntry(null);
                    },
                  },
                  {
                    label: 'Tự tin định hướng (1–5)',
                    value: confidenceLevel,
                    onChange: (v: 1 | 2 | 3 | 4 | 5) => {
                      setConfidenceLevel(v);
                      setSavedEntry(null);
                    },
                  },
                  {
                    label: 'Hài lòng phục vụ (1–5)',
                    value: serviceSatisfaction,
                    onChange: (v: 1 | 2 | 3 | 4 | 5) => {
                      setServiceSatisfaction(v);
                      setSavedEntry(null);
                    },
                  },
                ].map((metric) => (
                  <div key={metric.label} className="p-2.5 rounded-xl bg-white border border-[#E6EFE8] space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#3D574C]">{metric.label}</div>
                    <div className="grid grid-cols-5 gap-1">
                      {([1, 2, 3, 4, 5] as const).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => metric.onChange(num)}
                          className={`py-1 rounded-lg text-xs font-mono-num font-bold border transition-colors ${
                            metric.value === num
                              ? 'bg-[#D97706] border-[#D97706] text-white'
                              : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#5F786D] hover:text-[#13241E]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                <div className="md:col-span-5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNeedsPsychSupport(false);
                      setSavedEntry(null);
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                      !needsPsychSupport
                        ? 'bg-[#15803D] border-[#15803D] text-white'
                        : 'bg-white border-[#D7E3DA] text-[#3D574C]'
                    }`}
                  >
                    Tự chủ định hướng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNeedsPsychSupport(true);
                      setSavedEntry(null);
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                      needsPsychSupport
                        ? 'bg-[#EA580C] border-[#EA580C] text-white'
                        : 'bg-white border-[#D7E3DA] text-[#3D574C]'
                    }`}
                  >
                    Cần Tổ tâm lý hỗ trợ
                  </button>
                </div>
                <input
                  type="text"
                  value={confusionNote}
                  onChange={(e) => {
                    setConfusionNote(e.target.value);
                    setSavedEntry(null);
                  }}
                  placeholder="Điểm băn khoăn muốn gửi Tổ tâm lý (tùy chọn)..."
                  className="md:col-span-7 px-3 py-2 text-xs bg-white border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#3D574C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={psychConsent}
                  onChange={(e) => {
                    setPsychConsent(e.target.checked);
                    setSavedEntry(null);
                  }}
                  className="accent-[#D97706]"
                />
                <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                <span>
                  Đồng ý lưu ẩn danh (<span className="font-mono-num font-bold text-[#13241E]">HS-xxx</span>) phục vụ thống kê & tư vấn của Tổ tâm lý học đường.
                </span>
              </label>

              {actionNotice && (
                <div
                  role="status"
                  className="p-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#15803D] flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{actionNotice}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveServiceMetrics}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savedEntry ? 'Lưu cập nhật chỉ số' : 'Lưu chỉ số vào Tổ tâm lý'}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickExportTest('xlsx')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Xuất Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickExportTest('csv')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickExportTest('pdf')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#EA580C]" />
                    <span>Xuất PDF</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6EFE8]">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#3D574C]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
                  <strong className="text-[#13241E]">{preferredRegion}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-[#15803D]" />
                  <strong className="text-[#13241E]">{financialCondition}</strong>
                </span>
                {activeCombosList.length > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-[#EA580C]" />
                    <strong className="text-[#B45309]">{activeCombosList.join(', ')}</strong>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTestStartedAt(Date.now());
                    setTestChangesCount(0);
                    setSavedEntry(null);
                    setActionNotice('');
                    setQuizStep(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D7E3DA] bg-[#F7FAF7] text-xs font-bold text-[#3D574C] hover:text-[#13241E] whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Làm lại</span>
                </button>
                <button
                  type="button"
                  onClick={handleFinishQuizAndGoToStrategy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl whitespace-nowrap transition-colors"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>Xem Phương thức Ưu tiên ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Step Controls */}
        {quizStep < 5 && (
          <div className="pt-3.5 border-t border-[#E6EFE8] flex items-center justify-between gap-3">
            {quizStep > 0 ? (
              <button
                type="button"
                onClick={() => setQuizStep((quizStep - 1) as 0 | 1 | 2 | 3 | 4)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D7E3DA] bg-[#F7FAF7] text-xs font-bold text-[#3D574C] hover:text-[#13241E] whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại</span>
              </button>
            ) : (
              <span />
            )}

            {quizStep < 4 ? (
              <button
                type="button"
                onClick={() => setQuizStep((quizStep + 1) as 0 | 1 | 2 | 3 | 4)}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl whitespace-nowrap transition-colors"
              >
                <span>Tiếp theo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishQuizAndGoToStrategy}
                className="inline-flex items-center gap-2 px-5 py-2 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Hoàn tất & Mở Phương thức Ưu tiên</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
