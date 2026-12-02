import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Award,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  FileCheck2,
  Filter,
  FlaskConical,
  GripVertical,
  Heart,
  Info,
  ListOrdered,
  MapPin,
  Plus,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Target,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { MAJORS_CATALOG } from '../data/mockDataset';
import {
  analyzeMethodMatching,
  computeOfficialScore,
  getAverageGpa,
} from '../services/methodMatching';
import {
  AdmissionMethodCode,
  EligibilityCategory,
  MethodMatchEvaluation,
  UniversityProgram,
  VerificationStatus,
  WishItem,
} from '../types';

type StrategyTab = 'matching' | 'explore' | 'converter' | 'simulation' | 'wishes';

function VerificationBadge({ status }: { status: VerificationStatus }) {
  if (status === 'Chính thức') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] text-[11px] font-bold whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3 h-3 shrink-0" />
        <span>Chính thức</span>
      </span>
    );
  }
  if (status === 'Tham khảo') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] border border-[#FCD34D] text-[11px] font-bold whitespace-nowrap shrink-0">
        <Info className="w-3 h-3 shrink-0" />
        <span>Tham khảo</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFEDD5] text-[#C2410C] border border-[#FDBA74] text-[11px] font-bold whitespace-nowrap shrink-0">
      <AlertTriangle className="w-3 h-3 shrink-0" />
      <span>DEMO</span>
    </span>
  );
}

function EligibilityBadge({ category }: { category: EligibilityCategory }) {
  if (category === 'Đủ điều kiện') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] text-[11px] font-bold whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3 h-3 shrink-0" />
        <span>Đủ điều kiện</span>
      </span>
    );
  }
  if (category === 'Cần bổ sung điều kiện') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] border border-[#FCD34D] text-[11px] font-bold whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3 h-3 shrink-0" />
        <span>Cần bổ sung điều kiện</span>
      </span>
    );
  }
  if (category === 'Chưa đủ điều kiện') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5] text-[11px] font-bold whitespace-nowrap shrink-0">
        <XCircle className="w-3 h-3 shrink-0" />
        <span>Chưa đủ điều kiện</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1] text-[11px] font-bold whitespace-nowrap shrink-0">
      <Info className="w-3 h-3 shrink-0" />
      <span>Chưa đủ dữ liệu</span>
    </span>
  );
}

export function StrategyCenterView() {
  const {
    workspace,
    programs,
    toggleShortlistProgram,
    saveMethodStrategy,
    addScenario,
    deleteScenario,
    addWish,
    removeWish,
    moveWish,
    reorderWishIndex,
    updateWishPassion,
    addCustomProgram,
    setActiveNav,
    strategySelectedProgramId,
    setStrategySelectedProgramId,
    quizFocusSummary,
    setQuizFocusSummary,
  } = useWorkspace();

  const [tab, setTab] = useState<StrategyTab>('matching');
  const selectedProgramId =
    strategySelectedProgramId ||
    workspace?.shortlistedProgramIds[0] ||
    programs[0]?.id ||
    'hust::it-cs';
  const setSelectedProgramId = setStrategySelectedProgramId;

  useEffect(() => {
    if (quizFocusSummary?.completedAt) {
      setTab('matching');
    }
  }, [quizFocusSummary?.completedAt]);

  const [targetYear, setTargetYear] = useState<2026 | 2027 | 2028>(
    () => workspace?.profile.graduationYear || 2026
  );
  const [expandedMethodIds, setExpandedMethodIds] = useState<Record<string, boolean>>({});
  const [strategySavedNotice, setStrategySavedNotice] = useState('');
  const [showQuickCustomSchool, setShowQuickCustomSchool] = useState(false);
  const [quickSchoolUni, setQuickSchoolUni] = useState('');
  const [quickSchoolMajor, setQuickSchoolMajor] = useState('');
  const [quickSchoolRegion, setQuickSchoolRegion] = useState<'Miền Bắc' | 'Miền Trung' | 'Miền Nam'>('Miền Bắc');
  const [quickSchoolMethod, setQuickSchoolMethod] = useState<AdmissionMethodCode>('THPT');
  const [quickSchoolCombos, setQuickSchoolCombos] = useState('A00, A01, D01');
  const [quickSchoolCutoff, setQuickSchoolCutoff] = useState('25.0');
  const [hideSpotlightBanner, setHideSpotlightBanner] = useState(false);

  // Explore tab filters
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'Tất cả' | 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'>('Tất cả');
  const [groupFilter, setGroupFilter] = useState<string>('Tất cả');
  const [maxTuitionFilter, setMaxTuitionFilter] = useState<number>(80);
  const [verifyFilter, setVerifyFilter] = useState<'Tất cả' | VerificationStatus>('Tất cả');
  const [detailProgram, setDetailProgram] = useState<UniversityProgram | null>(null);

  // Score Converter inputs
  const avgRealGpa = workspace ? getAverageGpa(workspace.profile) : null;
  const [convExam, setConvExam] = useState<string>(() =>
    workspace?.profile.estimatedExamScore ? String(workspace.profile.estimatedExamScore) : '26.5'
  );
  const [convGpa, setConvGpa] = useState<string>(() => (avgRealGpa ? String(avgRealGpa) : '8.5'));
  const [convDgnl, setConvDgnl] = useState<string>(() =>
    workspace?.profile.dgnlScore ? String(workspace.profile.dgnlScore) : '920'
  );
  const [convDgtd, setConvDgtd] = useState<string>(() =>
    workspace?.profile.dgtdScore ? String(workspace.profile.dgtdScore) : '74'
  );
  const [convIelts, setConvIelts] = useState<string>(() =>
    workspace?.profile.ieltsScore ? String(workspace.profile.ieltsScore) : '6.5'
  );
  const [convSat, setConvSat] = useState<string>(() =>
    workspace?.profile.satScore ? String(workspace.profile.satScore) : '0'
  );

  // Simulation Lab state
  const [simMode, setSimMode] = useState<'real' | 'hypothetical'>('hypothetical');
  const [simExam, setSimExam] = useState<number>(
    () => workspace?.profile.estimatedExamScore ?? 26.5
  );
  const [simGpa, setSimGpa] = useState<number>(() => avgRealGpa ?? 8.5);
  const [simDgnl, setSimDgnl] = useState<number>(() => workspace?.profile.dgnlScore ?? 920);
  const [simDgtd, setSimDgtd] = useState<number>(() => workspace?.profile.dgtdScore ?? 75);
  const [simIelts, setSimIelts] = useState<number>(() => workspace?.profile.ieltsScore ?? 6.5);
  const [simMethodCode, setSimMethodCode] = useState<AdmissionMethodCode>('THPT');
  const [simName, setSimName] = useState('');
  const [simNote, setSimNote] = useState('');

  // Wish Optimizer drag state & quick-add state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [newWishProgramId, setNewWishProgramId] = useState<string>(programs[0]?.id ?? '');
  const [newWishMethodId, setNewWishMethodId] = useState<string>(
    programs[0]?.methods[0]?.id ?? ''
  );
  const [newWishPassion, setNewWishPassion] = useState<1 | 2 | 3 | 4 | 5>(4);

  if (!workspace) return null;

  const selectedProgram =
    programs.find((p) => p.id === selectedProgramId) ?? programs[0];

  const analysis = useMemo(() => {
    return analyzeMethodMatching(selectedProgram, workspace.profile, targetYear);
  }, [selectedProgram, workspace.profile, targetYear]);

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return programs.filter((p) => {
      if (regionFilter !== 'Tất cả' && p.region !== regionFilter) return false;
      if (groupFilter !== 'Tất cả' && p.majorGroup !== groupFilter) return false;
      if (p.tuitionMillionAvg > maxTuitionFilter) return false;
      if (verifyFilter !== 'Tất cả' && p.verificationStatus !== verifyFilter) return false;
      if (q) {
        const hay = `${p.universityName} ${p.universityShort} ${p.majorName} ${p.majorGroup} ${p.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [programs, searchQuery, regionFilter, groupFilter, maxTuitionFilter, verifyFilter]);

  const toggleExpandMethod = (id: string) => {
    setExpandedMethodIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveCurrentStrategy = () => {
    if (analysis.recommended.length === 0) return;
    saveMethodStrategy({
      programId: selectedProgram.id,
      universityName: selectedProgram.universityName,
      majorName: selectedProgram.majorName,
      targetYear,
      recommendedMethods: analysis.recommended.map((item) => ({
        tier: item.assignedTier ?? 'ƯU TIÊN 1',
        methodLabel: item.methodSpec.methodLabel,
        methodCode: item.methodSpec.methodCode,
        whySelected: item.explanation.whySelected,
      })),
    });
    setStrategySavedNotice(
      `Đã lưu chiến lược ${selectedProgram.universityShort} – ${selectedProgram.majorName} (${analysis.recommended.length} phương thức).`
    );
    setTimeout(() => setStrategySavedNotice(''), 3500);
  };

  const handleAddMethodToWishes = (evalItem: MethodMatchEvaluation, tierHint?: WishItem['tier']) => {
    const exists = workspace.wishes.some(
      (w) => w.programId === selectedProgram.id && w.methodId === evalItem.methodSpec.id
    );
    if (exists) {
      setTab('wishes');
      return;
    }

    let computedTier: WishItem['tier'] = tierHint ?? 'Phù hợp';
    if (!tierHint && evalItem.cutoffGap !== null) {
      if (evalItem.cutoffGap < -0.5) computedTier = 'Mơ ước';
      else if (evalItem.cutoffGap >= 1.2) computedTier = 'An toàn tương đối';
      else computedTier = 'Phù hợp';
    }

    addWish({
      programId: selectedProgram.id,
      methodId: evalItem.methodSpec.id,
      majorId: selectedProgram.majorId,
      majorName: selectedProgram.majorName,
      universityName: selectedProgram.universityName,
      region: selectedProgram.region,
      tuitionMillionAvg: selectedProgram.tuitionMillionAvg,
      methodCode: evalItem.methodSpec.methodCode,
      methodLabel: evalItem.methodSpec.methodLabel,
      passionLevel: 4,
      tier: computedTier,
      verificationStatus: evalItem.methodSpec.verificationStatus,
      note: evalItem.assignedTier ? `Gợi ý ${evalItem.assignedTier}` : 'Thêm từ Smart Method Matching',
    });
    setStrategySavedNotice(`Đã thêm vào danh sách nguyện vọng (${computedTier}).`);
    setTimeout(() => setStrategySavedNotice(''), 2600);
  };

  const converterResults = useMemo(() => {
    const eVal = Number(convExam);
    const gVal = Number(convGpa);
    const dgnlVal = Number(convDgnl);
    const dgtdVal = Number(convDgtd);
    const iVal = Number(convIelts);
    const sVal = Number(convSat);

    return selectedProgram.methods.map((spec) => {
      const res = computeOfficialScore(spec, {
        examScore: !Number.isNaN(eVal) && eVal > 0 ? eVal : null,
        gpaAvg: !Number.isNaN(gVal) && gVal > 0 ? gVal : null,
        dgnlScore: !Number.isNaN(dgnlVal) && dgnlVal > 0 ? dgnlVal : null,
        dgtdScore: !Number.isNaN(dgtdVal) && dgtdVal > 0 ? dgtdVal : null,
        ieltsScore: !Number.isNaN(iVal) && iVal > 0 ? iVal : null,
        satScore: !Number.isNaN(sVal) && sVal > 0 ? sVal : null,
        dgnlSystem: workspace.profile.dgnlSystem,
      });
      return { spec, ...res };
    });
  }, [
    selectedProgram,
    convExam,
    convGpa,
    convDgnl,
    convDgtd,
    convIelts,
    convSat,
    workspace.profile.dgnlSystem,
  ]);

  const activeSimSpec = useMemo(() => {
    return (
      selectedProgram.methods.find((m) => m.methodCode === simMethodCode) ??
      selectedProgram.methods[0]
    );
  }, [selectedProgram, simMethodCode]);

  const effectiveSimInputs = useMemo(() => {
    if (simMode === 'real') {
      return {
        examScore: workspace.profile.estimatedExamScore,
        gpaAvg: avgRealGpa,
        dgnlScore: workspace.profile.dgnlScore,
        dgtdScore: workspace.profile.dgtdScore,
        ieltsScore: workspace.profile.ieltsScore,
        satScore: workspace.profile.satScore,
        dgnlSystem: workspace.profile.dgnlSystem,
      };
    }
    return {
      examScore: simExam,
      gpaAvg: simGpa,
      dgnlScore: simDgnl,
      dgtdScore: simDgtd,
      ieltsScore: simIelts,
      satScore: workspace.profile.satScore,
      dgnlSystem: workspace.profile.dgnlSystem,
    };
  }, [
    simMode,
    workspace.profile,
    avgRealGpa,
    simExam,
    simGpa,
    simDgnl,
    simDgtd,
    simIelts,
  ]);

  const simScoreResult = useMemo(() => {
    if (!activeSimSpec) return { score: null, scaleMax: 30, note: 'Không có phương thức.' };
    return computeOfficialScore(activeSimSpec, effectiveSimInputs);
  }, [activeSimSpec, effectiveSimInputs]);

  const simChartData = useMemo(() => {
    if (!activeSimSpec) return [];
    const rows = activeSimSpec.historicalCutoffs.map((c) => ({
      label: `Năm ${c.year}`,
      diemChuan: c.cutoff,
      diemCuaBan: simScoreResult.score ?? undefined,
    }));
    if (rows.length === 0 && activeSimSpec.referenceCutoff !== null) {
      rows.push({
        label: 'Mốc tham khảo',
        diemChuan: activeSimSpec.referenceCutoff,
        diemCuaBan: simScoreResult.score ?? undefined,
      });
    }
    return rows;
  }, [activeSimSpec, simScoreResult.score]);

  const wishDiagnostics = useMemo(() => {
    const wishes = workspace.wishes;
    const warnings: { level: 'high' | 'medium'; message: string }[] = [];
    const safeCount = wishes.filter((w) => w.tier === 'An toàn tương đối').length;
    const dreamCount = wishes.filter((w) => w.tier === 'Mơ ước').length;
    const demoCount = wishes.filter((w) => w.verificationStatus !== 'Chính thức').length;

    if (wishes.length > 0 && safeCount === 0) {
      warnings.push({
        level: 'high',
        message:
          'Danh sách hiện chưa có nguyện vọng thuộc nhóm "An toàn tương đối". Nên bổ sung ít nhất 1–2 phương án dự phòng phù hợp năng lực.',
      });
    }
    if (wishes.length >= 2 && dreamCount === wishes.length) {
      warnings.push({
        level: 'high',
        message: 'Tất cả nguyện vọng hiện tại đều thuộc nhóm "Mơ ước" (rủi ro trượt toàn bộ cao).',
      });
    }
    if (wishes.length > 10) {
      warnings.push({
        level: 'medium',
        message:
          'Bạn đang có hơn 10 nguyện vọng; nên thu gọn về 5–10 lựa chọn rõ mục tiêu để giảm quá tải.',
      });
    }
    if (demoCount > 0) {
      warnings.push({
        level: 'medium',
        message: `Có ${demoCount} nguyện vọng dùng dữ liệu "Tham khảo" hoặc "DEMO" — nhớ đối chiếu lại Đề án tuyển sinh chính thức của trường trước khi chốt.`,
      });
    }
    if (wishes.length >= 2) {
      const first = wishes[0];
      const higherPassionLower = wishes.find((w, idx) => idx > 0 && w.passionLevel > first.passionLevel);
      if (higherPassionLower) {
        warnings.push({
          level: 'medium',
          message: `Nguyện vọng #${higherPassionLower.order} (${higherPassionLower.majorName} – ${higherPassionLower.universityName}) có mức yêu thích (${higherPassionLower.passionLevel}/5) cao hơn Nguyện vọng #1 (${first.passionLevel}/5). Theo quy chế lọc ảo, hãy đặt ngành bạn yêu thích nhất lên đầu.`,
        });
      }
    }
    return { warnings, safeCount, dreamCount };
  }, [workspace.wishes]);

  const handleSaveSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    addScenario({
      name:
        simName.trim() ||
        `${selectedProgram.universityShort} · ${activeSimSpec?.methodCode ?? 'THPT'} (${simMode === 'real' ? 'Hồ sơ thật' : 'Giả định'})`,
      programId: selectedProgram.id,
      universityName: selectedProgram.universityName,
      majorName: selectedProgram.majorName,
      examScore: simMode === 'real' ? workspace.profile.estimatedExamScore ?? 0 : simExam,
      gpaAverage: simMode === 'real' ? avgRealGpa ?? 0 : simGpa,
      dgnlScore: simMode === 'real' ? workspace.profile.dgnlScore ?? 0 : simDgnl,
      dgtdScore: simMode === 'real' ? workspace.profile.dgtdScore ?? 0 : simDgtd,
      ieltsScore: simMode === 'real' ? workspace.profile.ieltsScore ?? 0 : simIelts,
      selectedMethodCode: simMethodCode,
      isHypothetical: simMode === 'hypothetical',
      notes: simNote.trim(),
    });
    setSimName('');
    setSimNote('');
  };

  const handleAddWishQuick = (e: React.FormEvent) => {
    e.preventDefault();
    const prog = programs.find((p) => p.id === newWishProgramId) ?? programs[0];
    if (!prog) return;
    const meth = prog.methods.find((m) => m.id === newWishMethodId) ?? prog.methods[0];
    if (!meth) return;

    const evalRes = analyzeMethodMatching(prog, workspace.profile, targetYear);
    const matched =
      evalRes.recommended.find((r) => r.methodSpec.id === meth.id) ??
      evalRes.excludedOrUnfit.find((r) => r.methodSpec.id === meth.id);

    let tier: WishItem['tier'] = 'Phù hợp';
    if (matched?.cutoffGap !== null && matched?.cutoffGap !== undefined) {
      if (matched.cutoffGap < -0.5) tier = 'Mơ ước';
      else if (matched.cutoffGap >= 1.2) tier = 'An toàn tương đối';
    }

    addWish({
      programId: prog.id,
      methodId: meth.id,
      majorId: prog.majorId,
      majorName: prog.majorName,
      universityName: prog.universityName,
      region: prog.region,
      tuitionMillionAvg: prog.tuitionMillionAvg,
      methodCode: meth.methodCode,
      methodLabel: meth.methodLabel,
      passionLevel: newWishPassion,
      tier,
      verificationStatus: meth.verificationStatus,
      note: 'Thêm thủ công',
    });
  };

  const handleQuickAddCustomSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSchoolUni.trim() || !quickSchoolMajor.trim()) return;
    const cutoffNum = Number(quickSchoolCutoff);
    const idSlug = `custom-${Date.now()}`;
    const combos = quickSchoolCombos
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const safeCombos = combos.length > 0 ? combos : ['A00', 'A01', 'D01'];
    const methodLabelMap: Record<AdmissionMethodCode, string> = {
      THPT: 'Điểm thi tốt nghiệp THPT',
      HOC_BA: 'Xét học bạ THPT',
      KET_HOP: 'Xét tuyển kết hợp chứng chỉ / học bạ',
      DGNL: 'Đánh giá năng lực (ĐHQG)',
      DGTD: 'Đánh giá tư duy (TSA)',
      CHUNG_CHI_QT: 'Chứng chỉ quốc tế',
      XET_TUYEN_THANG: 'Xét tuyển thẳng / Tài năng',
      KHAC: 'Phương thức xét tuyển của trường',
    };
    const scaleMax =
      quickSchoolMethod === 'DGNL'
        ? workspace.profile.dgnlSystem === 'HN_150'
          ? 150
          : 1200
        : quickSchoolMethod === 'DGTD'
          ? 100
          : 30;
    const formulaType =
      quickSchoolMethod === 'HOC_BA'
        ? 'gpa_x3'
        : quickSchoolMethod === 'DGNL'
          ? workspace.profile.dgnlSystem === 'HN_150'
            ? 'dgnl_150'
            : 'dgnl_1200'
          : quickSchoolMethod === 'DGTD'
            ? 'dgtd_100'
            : quickSchoolMethod === 'KET_HOP'
              ? 'ielts_2_subjects'
              : 'sum_3';

    const newProgram: UniversityProgram = {
      id: idSlug,
      universityId: idSlug,
      universityName: quickSchoolUni.trim(),
      universityShort: quickSchoolUni.trim(),
      location: quickSchoolRegion,
      region: quickSchoolRegion,
      majorId: 'it-cs',
      majorName: quickSchoolMajor.trim(),
      majorGroup: 'Công nghệ & Kỹ thuật',
      tuitionRangeText: 'Theo đề án trường',
      tuitionMillionAvg: 35,
      admissionYear: targetYear,
      admissionSchemeUrl: 'https://thituyensinh.vn',
      sourceName: 'Trường & ngành học sinh tự nhập',
      lastUpdated: new Date().toLocaleDateString('vi-VN'),
      verificationStatus: 'Tham khảo',
      isUserAdded: true,
      methods: [
        {
          id: `${idSlug}-${quickSchoolMethod.toLowerCase()}`,
          methodCode: quickSchoolMethod,
          methodLabel: methodLabelMap[quickSchoolMethod],
          scaleMax,
          hasOfficialFormula: true,
          formulaType,
          conversionFormulaText: `Áp dụng công thức quy đổi theo phương thức ${methodLabelMap[quickSchoolMethod]}.`,
          conditions: ['Đối chiếu đề án tuyển sinh chính thức của trường'],
          subjectCombos: safeCombos,
          historicalCutoffs:
            !Number.isNaN(cutoffNum) && cutoffNum > 0
              ? [{ year: targetYear - 1, cutoff: cutoffNum, status: 'Tham khảo' }]
              : [],
          referenceCutoff: !Number.isNaN(cutoffNum) && cutoffNum > 0 ? cutoffNum : null,
          competitivenessLevel: 'Trung bình',
          verificationStatus: 'Tham khảo',
          sourceName: 'Tự nhập trực tiếp',
          sourceUrl: 'https://thituyensinh.vn',
          lastUpdated: new Date().toLocaleDateString('vi-VN'),
        },
        ...(quickSchoolMethod !== 'HOC_BA'
          ? [
              {
                id: `${idSlug}-hocba-sub`,
                methodCode: 'HOC_BA' as AdmissionMethodCode,
                methodLabel: 'Xét học bạ THPT (Tham khảo)',
                scaleMax: 30,
                hasOfficialFormula: true,
                formulaType: 'gpa_x3' as const,
                conversionFormulaText: 'Trung bình GPA × 3 theo quy đổi thang 30.',
                conditions: ['Kiểm tra ngưỡng học bạ theo từng năm của trường'],
                subjectCombos: safeCombos,
                historicalCutoffs: [],
                referenceCutoff: null,
                competitivenessLevel: 'Trung bình' as const,
                verificationStatus: 'Tham khảo' as VerificationStatus,
                sourceName: 'Bổ sung so sánh phương thức',
                sourceUrl: 'https://thituyensinh.vn',
                lastUpdated: new Date().toLocaleDateString('vi-VN'),
              },
            ]
          : []),
      ],
    };

    addCustomProgram(newProgram);
    toggleShortlistProgram(newProgram.id, newProgram.majorId);
    setSelectedProgramId(newProgram.id);
    setTab('matching');
    setQuickSchoolUni('');
    setQuickSchoolMajor('');
    setShowQuickCustomSchool(false);
    setStrategySavedNotice(
      `Đã thêm trường "${newProgram.universityShort} – ${newProgram.majorName}" và chuyển sang phân tích phương thức ưu tiên.`
    );
    setTimeout(() => setStrategySavedNotice(''), 4000);
  };

  const newWishSelectedProgram = programs.find((p) => p.id === newWishProgramId) ?? programs[0];

  return (
    <div className="space-y-5">
      {/* Deep Pine Forest Header — Mệnh Mộc + Vàng Cam */}
      <header className="relative overflow-hidden bg-[#132A24] text-[#F4F8F5] rounded-2xl p-5 sm:p-6 border border-[#23453B] shadow-md">
        <svg
          aria-hidden="true"
          viewBox="0 0 260 220"
          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-48 w-56 opacity-20 hidden md:block"
        >
          <circle cx="150" cy="110" r="88" fill="none" stroke="#F59E0B" strokeWidth="1.25" strokeDasharray="6 4" />
          <circle cx="150" cy="110" r="56" fill="none" stroke="#34D399" strokeWidth="1.25" />
          <circle cx="150" cy="110" r="22" fill="#F59E0B" fillOpacity="0.22" stroke="#FBBF24" strokeWidth="1.5" />
          <path d="M150 12 L150 208 M52 110 L248 110" stroke="#10B981" strokeWidth="1" />
          <circle cx="150" cy="110" r="5" fill="#FBBF24" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#1D3E35] border border-[#F59E0B]/40 text-[#FBBF24] flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#FBBF24]">
                CHIẾN LƯỢC XÉT TUYỂN · TRUNG TÂM TỐI ƯU GP3
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#F8FAF8] mt-0.5">
                Chiến lược xét tuyển
              </h1>
              <p className="text-xs text-[#B7CEC2] mt-0.5">
                Phân tích phương thức tối ưu, quy đổi điểm chính thức, mô phỏng kịch bản và xếp thứ tự nguyện vọng
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#0E201B] border border-[#23453B]">
              <span className="text-xs font-bold text-[#B7CEC2] whitespace-nowrap">Năm:</span>
              {([2026, 2027, 2028] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setTargetYear(yr)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono-num font-bold transition-colors whitespace-nowrap ${
                    targetYear === yr
                      ? 'bg-[#F59E0B] text-[#13241E]'
                      : 'text-[#C6D9CE] hover:text-white hover:bg-[#1B3B32]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Golden-Orange + Wood 5 Tool Tabs */}
        <div className="relative z-10 mt-4 pt-3.5 border-t border-[#23453B] flex flex-wrap gap-1.5">
          {[
            { id: 'matching' as const, label: 'Phương thức tối ưu', icon: Sparkles },
            { id: 'explore' as const, label: 'Trường & Ngành', icon: Compass },
            { id: 'converter' as const, label: 'Quy đổi điểm', icon: Calculator },
            { id: 'simulation' as const, label: 'Mô phỏng điểm', icon: FlaskConical },
            { id: 'wishes' as const, label: 'Sắp xếp Nguyện vọng', icon: ListOrdered },
          ].map((item) => {
            const active = tab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#F59E0B] border-[#F59E0B] text-[#13241E]'
                    : 'bg-[#0E201B] border-[#23453B] text-[#C6D9CE] hover:text-white hover:border-[#F59E0B]/45'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {strategySavedNotice && (
        <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs sm:text-sm font-semibold text-[#15803D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{strategySavedNotice}</span>
        </div>
      )}

      {/* Program Quick Selector Bar (Shared across Matching, Converter, Simulation) */}
      {(tab === 'matching' || tab === 'converter' || tab === 'simulation') && (
        <section className="bg-white border border-[#D7E3DA] rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="strategy-program-select"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#B45309] mb-1"
              >
                Trường & Ngành đang phân tích
              </label>
              <select
                id="strategy-program-select"
                value={selectedProgram.id}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-semibold text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.universityShort} — {p.majorName} ({p.region} · {p.verificationStatus})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <VerificationBadge status={selectedProgram.verificationStatus} />
              <button
                type="button"
                onClick={() => toggleShortlistProgram(selectedProgram.id, selectedProgram.majorId)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                  workspace.shortlistedProgramIds.includes(selectedProgram.id)
                    ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                    : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                }`}
              >
                {workspace.shortlistedProgramIds.includes(selectedProgram.id) ? (
                  <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {workspace.shortlistedProgramIds.includes(selectedProgram.id)
                    ? 'Đang quan tâm'
                    : 'Lưu quan tâm'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setDetailProgram(selectedProgram)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] hover:border-[#15803D] transition-colors whitespace-nowrap shrink-0"
              >
                <Info className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Chi tiết đề án</span>
              </button>
              <button
                type="button"
                onClick={() => setShowQuickCustomSchool((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                  showQuickCustomSchool
                    ? 'bg-[#EA580C] border-[#EA580C] text-white'
                    : 'bg-[#FFFBEB] border-[#F59E0B] text-[#B45309] hover:bg-[#FEF3C7]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span>{showQuickCustomSchool ? 'Đóng nhập trường' : '+ Tự nhập trường'}</span>
              </button>
            </div>
          </div>

          {showQuickCustomSchool && (
            <form
              onSubmit={handleQuickAddCustomSchool}
              className="p-4 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/45 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
            >
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Tên trường đại học *
                </label>
                <input
                  type="text"
                  required
                  value={quickSchoolUni}
                  onChange={(e) => setQuickSchoolUni(e.target.value)}
                  placeholder="VD: ĐH Công nghiệp Hà Nội / ĐH Cần Thơ"
                  className="w-full px-3 py-2 text-xs font-medium text-[#13241E] bg-white border border-[#D7E3DA] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Tên ngành mong muốn *
                </label>
                <input
                  type="text"
                  required
                  value={quickSchoolMajor}
                  onChange={(e) => setQuickSchoolMajor(e.target.value)}
                  placeholder="VD: Logistics, Sư phạm Toán, Thiết kế..."
                  className="w-full px-3 py-2 text-xs font-medium text-[#13241E] bg-white border border-[#D7E3DA] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Khu vực
                </label>
                <select
                  value={quickSchoolRegion}
                  onChange={(e) => setQuickSchoolRegion(e.target.value as typeof quickSchoolRegion)}
                  className="w-full px-3 py-2 text-xs font-medium text-[#13241E] bg-white border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                >
                  <option value="Miền Bắc">Miền Bắc</option>
                  <option value="Miền Trung">Miền Trung</option>
                  <option value="Miền Nam">Miền Nam</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Phương thức chính
                </label>
                <select
                  value={quickSchoolMethod}
                  onChange={(e) => setQuickSchoolMethod(e.target.value as AdmissionMethodCode)}
                  className="w-full px-3 py-2 text-xs font-medium text-[#13241E] bg-white border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                >
                  <option value="THPT">Thi THPT</option>
                  <option value="HOC_BA">Học bạ THPT</option>
                  <option value="KET_HOP">Xét kết hợp</option>
                  <option value="DGNL">Đánh giá năng lực</option>
                  <option value="DGTD">Đánh giá tư duy</option>
                  <option value="XET_TUYEN_THANG">Xét tuyển thẳng</option>
                </select>
              </div>
              <div className="lg:col-span-3">
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Tổ hợp xét tuyển (cách nhau bởi dấu phẩy)
                </label>
                <input
                  type="text"
                  value={quickSchoolCombos}
                  onChange={(e) => setQuickSchoolCombos(e.target.value)}
                  placeholder="A00, A01, D01"
                  className="w-full px-3 py-2 text-xs font-medium text-[#13241E] bg-white border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Điểm chuẩn tham khảo
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={quickSchoolCutoff}
                  onChange={(e) => setQuickSchoolCutoff(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono-num font-bold text-[#13241E] bg-white border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>
              <div className="lg:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Thêm & Phân tích ngay</span>
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* TAB 1: SMART METHOD MATCHING */}
      {tab === 'matching' && (
        <div className="space-y-4">
          {/* Concise 1-line Post-Quiz Sync Strip (no duplicate cards!) */}
          {!hideSpotlightBanner &&
            analysis.recommended.length > 0 &&
            (Boolean(quizFocusSummary) ||
              Boolean(workspace.profile.preferredMethodCodes?.length) ||
              Boolean(workspace.profile.preferredCombos?.length)) && (
              <div className="bg-[#FFFBEB] border border-[#F59E0B]/45 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#13241E]">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EA580C] text-white text-[10.5px] font-extrabold uppercase tracking-wider">
                    <Star className="w-3 h-3 fill-white" />
                    <span>Đã đồng bộ từ trắc nghiệm</span>
                  </span>
                  {workspace.profile.preferredCombos && workspace.profile.preferredCombos.length > 0 && (
                    <span className="font-semibold">
                      Tổ hợp: <strong className="text-[#B45309]">{workspace.profile.preferredCombos.join(', ')}</strong>
                    </span>
                  )}
                  {workspace.profile.preferredMethodCodes && workspace.profile.preferredMethodCodes.length > 0 && (
                    <span className="font-semibold">
                      · Ưu tiên: <strong className="text-[#15803D]">{workspace.profile.preferredMethodCodes.join(' · ')}</strong>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveNav('profile')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:underline whitespace-nowrap"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Xem phiếu trắc nghiệm</span>
                  </button>
                  {quizFocusSummary && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizFocusSummary(null);
                        setHideSpotlightBanner(true);
                      }}
                      className="text-xs font-semibold text-[#5F786D] hover:text-[#13241E]"
                    >
                      Ẩn
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* Circular 95/2026 Governance Banner */}
          <div className="bg-[#132A24] border border-[#23453B] text-[#F4F8F5] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#FBBF24] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>SMART METHOD MATCHING · THÔNG TƯ 95/2026/TT-BGDĐT · NĂM {targetYear}</span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#F8FAF8]">
                {analysis.summaryHeadline}
              </h2>
              <p className="text-xs text-[#B7CEC2] leading-relaxed max-w-3xl">
                {analysis.regulationNote}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSaveCurrentStrategy}
                disabled={analysis.recommended.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#F59E0B] hover:bg-[#FBBF24] disabled:opacity-50 text-[#13241E] text-xs font-extrabold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Save className="w-4 h-4 shrink-0" />
                <span>Lưu chiến lược này</span>
              </button>
            </div>
          </div>

          {/* Direct Admission */}
          {analysis.directAdmission && (
            <div className="bg-[#ECFDF5] border border-[#86EFAC] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#15803D]">
                  <Award className="w-4 h-4" />
                  <span>XÉT TUYỂN THẲNG / TÀI NĂNG (KHÔNG TÍNH VÀO GIỚI HẠN PHƯƠNG THỨC)</span>
                </div>
                <div className="font-display text-base font-bold text-[#13241E]">
                  {analysis.directAdmission.methodSpec.methodLabel}
                </div>
                <p className="text-xs text-[#3D574C]">
                  {analysis.directAdmission.explanation.whySelected}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleAddMethodToWishes(analysis.directAdmission!, 'Phù hợp')}
                className="px-3.5 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold rounded-xl whitespace-nowrap shrink-0"
              >
                + Thêm vào Nguyện vọng
              </button>
            </div>
          )}

          {/* Priority Recommendations 1..3 */}
          {analysis.recommended.length === 0 ? (
            <div className="bg-white border border-[#D7E3DA] rounded-2xl p-7 text-center space-y-3">
              <AlertTriangle className="w-8 h-8 text-[#D97706] mx-auto" />
              <h3 className="font-display text-lg font-bold text-[#13241E]">
                Chưa đủ dữ liệu hồ sơ để xếp hạng phương thức tối ưu
              </h3>
              <p className="text-sm text-[#3D574C] max-w-lg mx-auto">
                Hãy nhập điểm GPA học bạ hoặc điểm thi thử THPT trong Hồ sơ cá nhân để Smart Method Matching tính toán chính xác điều kiện và độ lợi thế của bạn.
              </p>
              <button
                type="button"
                onClick={() => setActiveNav('profile')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl"
              >
                <span>Cập nhật Hồ sơ cá nhân</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {analysis.recommended.map((item) => {
                const isExpanded = Boolean(expandedMethodIds[item.methodSpec.id]);
                const matchesQuizMethod = Boolean(
                  workspace.profile.preferredMethodCodes?.includes(item.methodSpec.methodCode)
                );
                const isPriority1 = item.assignedTier === 'ƯU TIÊN 1';

                return (
                  <article
                    key={item.methodSpec.id}
                    className={`rounded-2xl bg-white border p-5 ${
                      isPriority1
                        ? 'border-[#D97706] ring-1 ring-[#F59E0B]/30 shadow-xs'
                        : 'border-[#D7E3DA]'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap ${
                              isPriority1
                                ? 'bg-[#EA580C] text-white'
                                : 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D]'
                            }`}
                          >
                            {item.assignedTier}
                          </span>
                          {matchesQuizMethod && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFBEB] text-[#B45309] border border-[#FCD34D] text-[11px] font-bold whitespace-nowrap">
                              <Star className="w-3 h-3 fill-[#D97706] text-[#D97706]" />
                              <span>Ưu tiên từ trắc nghiệm</span>
                            </span>
                          )}
                          <EligibilityBadge category={item.eligibility} />
                          <VerificationBadge status={item.methodSpec.verificationStatus} />
                        </div>

                        <h3 className="font-display text-lg font-bold text-[#13241E]">
                          {item.methodSpec.methodLabel}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#3D574C] leading-relaxed">
                          {item.explanation.whySelected}
                        </p>
                      </div>

                      <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-2.5 shrink-0">
                        <div className="px-3 py-2 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] min-w-[105px]">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F786D]">
                            Điểm quy đổi
                          </div>
                          <div className="text-base font-mono-num font-bold text-[#13241E] mt-0.5">
                            {item.convertedScore !== null
                              ? `${item.convertedScore}/${item.methodSpec.scaleMax}`
                              : 'Chưa đủ'}
                          </div>
                        </div>

                        <div className="px-3 py-2 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] min-w-[105px]">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F786D]">
                            Chuẩn tham khảo
                          </div>
                          <div className="text-base font-mono-num font-bold text-[#13241E] mt-0.5">
                            {item.methodSpec.referenceCutoff !== null
                              ? item.methodSpec.referenceCutoff
                              : 'Xét hồ sơ'}
                          </div>
                        </div>

                        <div
                          className={`px-3 py-2 rounded-xl border min-w-[95px] ${
                            isPriority1
                              ? 'bg-[#FFFBEB] border-[#F59E0B]/45'
                              : 'bg-[#ECFDF5] border-[#A7F3D0]'
                          }`}
                        >
                          <div
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              isPriority1 ? 'text-[#B45309]' : 'text-[#15803D]'
                            }`}
                          >
                            Độ phù hợp
                          </div>
                          <div className="text-base font-mono-num font-bold text-[#13241E] mt-0.5">
                            {item.criteria.weightedTotal}/100
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-3.5 border-t border-[#E6EFE8] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleExpandMethod(item.methodSpec.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-[#EA580C] whitespace-nowrap"
                      >
                        <span>{isExpanded ? 'Thu gọn chi tiết 6 câu hỏi' : 'Xem chi tiết'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-[#5F786D]">
                          Nguồn: {item.methodSpec.sourceName} ({item.methodSpec.lastUpdated})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddMethodToWishes(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Thêm vào Nguyện vọng</span>
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-[#E6EFE8] space-y-4">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#5F786D] mb-2">
                            ĐÁNH GIÁ TRÊN 6 TIÊU CHÍ (KHÔNG CHỈ XEM ĐIỂM QUY ĐỔI)
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {[
                              { label: '1. Phù hợp năng lực hiện tại', val: item.criteria.currentAbilityFit },
                              { label: '2. Tận dụng điểm mạnh', val: item.criteria.strengthLeverage },
                              { label: '3. Mức độ cạnh tranh cân bằng', val: item.criteria.competitionBalance },
                              { label: '4. Tiết kiệm chi phí & thời gian', val: item.criteria.costTimeEfficiency },
                              { label: '5. Sẵn sàng điều kiện xét', val: item.criteria.eligibilityReadiness },
                              { label: '6. Mở rộng cơ hội xét tuyển', val: item.criteria.opportunityExpansion },
                            ].map((c) => (
                              <div
                                key={c.label}
                                className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8]"
                              >
                                <div className="flex items-center justify-between text-xs font-semibold text-[#13241E] mb-1">
                                  <span>{c.label}</span>
                                  <span className="font-mono-num font-bold text-[#B45309]">
                                    {c.val}/100
                                  </span>
                                </div>
                                <div className="h-1.5 bg-[#E6EFE8] rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#D97706] rounded-full"
                                    style={{ width: `${c.val}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                          <div className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] space-y-1.5">
                            <div className="font-bold text-[#13241E]">
                              1. Vì sao phương thức này được chọn?
                            </div>
                            <p className="text-[#3D574C] leading-relaxed">
                              {item.explanation.whySelected}
                            </p>
                            <div className="font-bold text-[#13241E] pt-1.5">
                              2. Học sinh có lợi thế gì?
                            </div>
                            <ul className="list-disc list-inside text-[#3D574C] space-y-1">
                              {item.explanation.studentAdvantages.map((adv) => (
                                <li key={adv}>{adv}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] space-y-1.5">
                            <div className="font-bold text-[#15803D]">
                              3. Đã đáp ứng điều kiện gì?
                            </div>
                            {item.explanation.metConditions.length > 0 ? (
                              <ul className="list-disc list-inside text-[#3D574C] space-y-1">
                                {item.explanation.metConditions.map((m) => (
                                  <li key={m}>{m}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-[#5F786D]">Chưa ghi nhận điều kiện đã khớp.</p>
                            )}

                            <div className="font-bold text-[#B45309] pt-1.5">
                              4. Còn thiếu điều kiện gì?
                            </div>
                            {item.explanation.missingConditions.length > 0 ? (
                              <ul className="list-disc list-inside text-[#B45309] space-y-1">
                                {item.explanation.missingConditions.map((m) => (
                                  <li key={m}>{m}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-[#15803D]">Đã đủ các điều kiện cơ bản theo dữ liệu hiện có.</p>
                            )}
                          </div>

                          <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-1.5">
                            <div className="font-bold text-[#15803D]">
                              5. Cần chuẩn bị thêm gì?
                            </div>
                            <ul className="list-disc list-inside text-[#13241E] space-y-1">
                              {item.explanation.nextPreparations.map((prep) => (
                                <li key={prep}>{prep}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] space-y-1.5">
                            <div className="font-bold text-[#B45309]">
                              6. Rủi ro cần lưu ý?
                            </div>
                            <ul className="list-disc list-inside text-[#3D574C] space-y-1">
                              {item.explanation.risks.map((r) => (
                                <li key={r}>{r}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {analysis.excludedOrUnfit.length > 0 && (
            <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5F786D]">
                <ShieldAlert className="w-4 h-4 text-[#D97706]" />
                <span>Phương thức không khuyến nghị / chưa đủ điều kiện ({analysis.excludedOrUnfit.length})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.excludedOrUnfit.map((ex) => (
                  <div
                    key={ex.methodSpec.id}
                    className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#13241E]">
                        {ex.methodSpec.methodLabel}
                      </span>
                      <EligibilityBadge category={ex.eligibility} />
                    </div>
                    <p className="text-xs text-[#3D574C] leading-relaxed">
                      {ex.excludedReason || ex.explanation.whySelected}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: UNIVERSITY & MAJOR EXPLORATION */}
      {tab === 'explore' && (
        <div className="space-y-4">
          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#13241E]">
                  Tra cứu Trường đại học & Ngành đào tạo
                </h2>
                <p className="text-xs text-[#5F786D]">Lọc theo khu vực, nhóm ngành, mức học phí và trạng thái kiểm chứng</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-[#5F786D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên trường, ngành học, địa điểm..."
                  className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as typeof regionFilter)}
                  aria-label="Lọc khu vực"
                  className="w-full px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-xl focus:outline-none focus:border-[#D97706]"
                >
                  <option value="Tất cả">Tất cả khu vực</option>
                  <option value="Miền Bắc">Miền Bắc</option>
                  <option value="Miền Trung">Miền Trung</option>
                  <option value="Miền Nam">Miền Nam</option>
                </select>
              </div>

              <div className="md:col-span-4">
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  aria-label="Lọc nhóm ngành"
                  className="w-full px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-xl focus:outline-none focus:border-[#D97706]"
                >
                  <option value="Tất cả">Tất cả nhóm ngành</option>
                  <option value="Công nghệ & Kỹ thuật">Công nghệ & Kỹ thuật</option>
                  <option value="Kinh tế & Quản trị">Kinh tế & Quản trị</option>
                  <option value="Ngôn ngữ & Truyền thông">Ngôn ngữ & Truyền thông</option>
                  <option value="Khoa học Xã hội & Sức khỏe">Khoa học Xã hội & Sức khỏe</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E6EFE8] text-xs">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-[#3D574C] flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-[#D97706]" />
                  Học phí tối đa:
                </span>
                <input
                  type="range"
                  min={20}
                  max={80}
                  step={5}
                  value={maxTuitionFilter}
                  onChange={(e) => setMaxTuitionFilter(Number(e.target.value))}
                  className="accent-[#D97706]"
                />
                <span className="font-mono-num font-bold text-[#B45309]">
                  ≤ {maxTuitionFilter} triệu/năm
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-[#5F786D]">Trạng thái:</span>
                {(['Tất cả', 'Chính thức', 'Tham khảo', 'DEMO'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setVerifyFilter(st)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors whitespace-nowrap ${
                      verifyFilter === st
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#F7FAF7] border border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPrograms.map((p) => {
              const saved = workspace.shortlistedProgramIds.includes(p.id);
              const majorMeta = MAJORS_CATALOG.find((m) => m.id === p.majorId);
              return (
                <article
                  key={p.id}
                  className="bg-white border border-[#D7E3DA] hover:border-[#D97706] rounded-2xl p-5 flex flex-col justify-between gap-3.5 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] truncate">
                          {p.universityShort}
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#13241E]">
                          {p.majorName}
                        </h3>
                      </div>
                      <VerificationBadge status={p.verificationStatus} />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#5F786D]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                        {p.location}
                      </span>
                      <span className="font-mono-num font-bold text-[#13241E]">
                        {p.tuitionRangeText}
                      </span>
                    </div>

                    {majorMeta && (
                      <p className="text-xs text-[#4B6358] leading-relaxed line-clamp-2">
                        {majorMeta.intro}
                      </p>
                    )}

                    <div className="text-xs text-[#5F786D]">
                      <strong className="text-[#13241E]">{p.methods.length} phương thức:</strong>{' '}
                      {p.methods.map((m) => m.methodCode).join(' · ')}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E6EFE8] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleShortlistProgram(p.id, p.majorId)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap ${
                          saved
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                            : 'bg-[#F7FAF7] border-[#D7E3DA] text-[#3D574C] hover:border-[#D97706]'
                        }`}
                      >
                        {saved ? (
                          <BookmarkCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                        <span>{saved ? 'Đã lưu' : 'Quan tâm'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDetailProgram(p)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] hover:border-[#15803D] whitespace-nowrap"
                      >
                        Xem chi tiết
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProgramId(p.id);
                        setTab('matching');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Phân tích phương thức</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SCORE CONVERTER */}
      {tab === 'converter' && (
        <div className="space-y-4">
          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-8.5 h-8.5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0 mt-0.5">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#13241E]">
                    Quy đổi điểm theo công thức chính thức từng phương thức
                  </h2>
                  <p className="text-xs text-[#5F786D] mt-0.5">
                    Chỉ áp dụng công thức công bố của trường/ngành đang chọn. Nếu chưa có công thức chính thức, hệ thống thông báo rõ thay vì tự suy diễn.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConvExam(
                    workspace.profile.estimatedExamScore
                      ? String(workspace.profile.estimatedExamScore)
                      : ''
                  );
                  setConvGpa(avgRealGpa ? String(avgRealGpa) : '');
                  setConvDgnl(workspace.profile.dgnlScore ? String(workspace.profile.dgnlScore) : '');
                  setConvDgtd(workspace.profile.dgtdScore ? String(workspace.profile.dgtdScore) : '');
                  setConvIelts(workspace.profile.ieltsScore ? String(workspace.profile.ieltsScore) : '');
                  setConvSat(workspace.profile.satScore ? String(workspace.profile.satScore) : '');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
              >
                Nạp điểm từ Hồ sơ cá nhân
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: 'THPT (thang 30)', val: convExam, set: setConvExam, step: '0.1' },
                { label: 'GPA TB (thang 10)', val: convGpa, set: setConvGpa, step: '0.1' },
                {
                  label:
                    workspace.profile.dgnlSystem === 'HN_150'
                      ? 'ĐGNL HSA (150)'
                      : 'ĐGNL HCM (1200)',
                  val: convDgnl,
                  set: setConvDgnl,
                  step: '1',
                },
                { label: 'ĐGTD TSA (100)', val: convDgtd, set: setConvDgtd, step: '0.5' },
                { label: 'IELTS', val: convIelts, set: setConvIelts, step: '0.5' },
                { label: 'SAT (1600)', val: convSat, set: setConvSat, step: '10' },
              ].map((inp) => (
                <div key={inp.label}>
                  <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                    {inp.label}
                  </label>
                  <input
                    type="number"
                    step={inp.step}
                    value={inp.val}
                    onChange={(e) => inp.set(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#13241E] bg-[#F7FAF7] border border-[#D7E3DA] rounded-xl focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {converterResults.map(({ spec, score, scaleMax, note }) => (
              <article
                key={spec.id}
                className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                      {spec.methodCode}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#13241E]">
                      {spec.methodLabel}
                    </h3>
                  </div>
                  <VerificationBadge status={spec.verificationStatus} />
                </div>

                {spec.hasOfficialFormula ? (
                  <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold text-[#5F786D]">Kết quả quy đổi</div>
                      <div className="text-xl font-mono-num font-bold text-[#13241E]">
                        {score !== null ? `${score} / ${scaleMax}` : 'Chưa đủ đầu vào'}
                      </div>
                    </div>
                    {spec.referenceCutoff !== null && (
                      <div className="text-right">
                        <div className="text-[11px] font-semibold text-[#5F786D]">Mốc chuẩn tham khảo</div>
                        <div className="text-base font-mono-num font-bold text-[#15803D]">
                          {spec.referenceCutoff}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-xs font-bold text-[#B45309] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Chưa có công thức quy đổi chính thức</span>
                  </div>
                )}

                <div className="text-xs text-[#4B6358] space-y-1">
                  <div>
                    <strong className="text-[#13241E]">Công thức:</strong> {spec.conversionFormulaText}
                  </div>
                  <div>
                    <strong className="text-[#13241E]">Ghi chú tính toán:</strong> {note}
                  </div>
                  <div className="text-[11px] text-[#5F786D] pt-1">
                    Nguồn: {spec.sourceName} · Cập nhật: {spec.lastUpdated}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ADMISSION SIMULATION */}
      {tab === 'simulation' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <section className="lg:col-span-5 bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#13241E]">
                    Thiết lập kịch bản
                  </h2>
                </div>
                <div className="flex items-center bg-[#F1F6F2] p-1 rounded-xl border border-[#D7E3DA]">
                  <button
                    type="button"
                    onClick={() => setSimMode('real')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                      simMode === 'real' ? 'bg-[#D97706] text-white' : 'text-[#5F786D]'
                    }`}
                  >
                    Dữ liệu thật
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimMode('hypothetical')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                      simMode === 'hypothetical' ? 'bg-[#D97706] text-white' : 'text-[#5F786D]'
                    }`}
                  >
                    Giả định
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl text-xs font-semibold flex items-center gap-2 bg-[#F7FAF7] text-[#3D574C] border border-[#E6EFE8]">
                <Info className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>
                  {simMode === 'real'
                    ? 'Đang dùng trực tiếp điểm trong Hồ sơ cá nhân của bạn.'
                    : 'Đang dùng điểm giả định để thử kịch bản — không ghi đè lên Hồ sơ thật.'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D574C] mb-1">
                  Phương thức mô phỏng tại {selectedProgram.universityShort}
                </label>
                <select
                  value={activeSimSpec?.methodCode ?? 'THPT'}
                  onChange={(e) => setSimMethodCode(e.target.value as AdmissionMethodCode)}
                  className="w-full px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-xl focus:outline-none focus:border-[#D97706]"
                >
                  {selectedProgram.methods.map((m) => (
                    <option key={m.id} value={m.methodCode}>
                      {m.methodLabel}
                    </option>
                  ))}
                </select>
              </div>

              {simMode === 'hypothetical' && (
                <div className="space-y-2.5 pt-1">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-[#3D574C]">Điểm thi THPT giả định</span>
                      <span className="font-mono-num text-[#B45309]">{simExam}/30</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={30}
                      step={0.1}
                      value={simExam}
                      onChange={(e) => setSimExam(Number(e.target.value))}
                      className="w-full accent-[#D97706]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-[#3D574C]">GPA Học bạ giả định</span>
                      <span className="font-mono-num text-[#B45309]">{simGpa}/10</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={10}
                      step={0.1}
                      value={simGpa}
                      onChange={(e) => setSimGpa(Number(e.target.value))}
                      className="w-full accent-[#D97706]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-[#3D574C]">
                        ĐGNL ({workspace.profile.dgnlSystem === 'HN_150' ? 'thang 150' : 'thang 1200'})
                      </span>
                      <span className="font-mono-num text-[#B45309]">{simDgnl}</span>
                    </div>
                    <input
                      type="range"
                      min={workspace.profile.dgnlSystem === 'HN_150' ? 50 : 500}
                      max={workspace.profile.dgnlSystem === 'HN_150' ? 150 : 1200}
                      step={workspace.profile.dgnlSystem === 'HN_150' ? 1 : 10}
                      value={simDgnl}
                      onChange={(e) => setSimDgnl(Number(e.target.value))}
                      className="w-full accent-[#D97706]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-[#3D574C]">ĐGTD TSA (thang 100)</span>
                      <span className="font-mono-num text-[#B45309]">{simDgtd}/100</span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={100}
                      step={0.5}
                      value={simDgtd}
                      onChange={(e) => setSimDgtd(Number(e.target.value))}
                      className="w-full accent-[#D97706]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-[#3D574C]">IELTS giả định</span>
                      <span className="font-mono-num text-[#B45309]">{simIelts}</span>
                    </div>
                    <input
                      type="range"
                      min={4.0}
                      max={8.5}
                      step={0.5}
                      value={simIelts}
                      onChange={(e) => setSimIelts(Number(e.target.value))}
                      className="w-full accent-[#D97706]"
                    />
                  </div>
                </div>
              )}

              <form onSubmit={handleSaveSimulation} className="pt-3 border-t border-[#E6EFE8] space-y-2">
                <input
                  type="text"
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  placeholder="Tên kịch bản (VD: Mục tiêu tăng 0.8 điểm Toán)"
                  className="w-full px-3 py-2 text-xs bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
                <input
                  type="text"
                  value={simNote}
                  onChange={(e) => setSimNote(e.target.value)}
                  placeholder="Ghi chú kịch bản..."
                  className="w-full px-3 py-2 text-xs bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] placeholder-[#7C9488] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu kịch bản mô phỏng</span>
                </button>
              </form>
            </section>

            {/* Right Chart & Result */}
            <section className="lg:col-span-7 bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                    SO SÁNH VỚI MỐC ĐIỂM CHUẨN CÁC NĂM
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#13241E]">
                    {activeSimSpec?.methodLabel}
                  </h3>
                </div>

                <div className="px-3.5 py-2 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/45 text-right">
                  <div className="text-[10px] font-bold uppercase text-[#B45309]">
                    {simMode === 'real' ? 'Điểm hồ sơ thật' : 'Điểm giả định'}
                  </div>
                  <div className="text-xl font-mono-num font-bold text-[#13241E]">
                    {simScoreResult.score !== null
                      ? `${simScoreResult.score} / ${simScoreResult.scaleMax}`
                      : 'Chưa đủ dữ liệu'}
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#4B6358]">{simScoreResult.note}</p>

              <div className="h-60 w-full">
                {simChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={simChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2EBE4" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#4B6358' }} stroke="#B8CCC0" />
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
                      <Bar dataKey="diemChuan" name="Điểm chuẩn lịch sử" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                      {simScoreResult.score !== null && (
                        <Bar
                          dataKey="diemCuaBan"
                          name={simMode === 'real' ? 'Điểm hồ sơ thật' : 'Điểm mô phỏng'}
                          fill="#D97706"
                          radius={[6, 6, 0, 0]}
                        />
                      )}
                      {activeSimSpec?.referenceCutoff && (
                        <ReferenceLine y={activeSimSpec.referenceCutoff} stroke="#15803D" strokeDasharray="4 4" />
                      )}
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center rounded-xl bg-[#F7FAF7] border border-dashed border-[#B8CCC0] text-xs text-[#5F786D] p-6 text-center">
                    Phương thức này xét theo hồ sơ/chứng chỉ riêng nên không có biểu đồ điểm chuẩn số.
                  </div>
                )}
              </div>

              {workspace.scenarios.length > 0 && (
                <div className="pt-3.5 border-t border-[#E6EFE8] space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#5F786D]">
                    Kịch bản đã lưu ({workspace.scenarios.length})
                  </div>
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {workspace.scenarios.map((sc) => (
                      <div
                        key={sc.id}
                        className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#13241E] truncate">{sc.name}</span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#B45309]">
                              {sc.isHypothetical ? 'Giả định' : 'Hồ sơ thật'}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-[#5F786D] mt-0.5">
                            THPT {sc.examScore} · GPA {sc.gpaAverage} · ĐGNL {sc.dgnlScore} · IELTS {sc.ieltsScore}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteScenario(sc.id)}
                          aria-label="Xóa kịch bản"
                          className="p-1.5 text-[#5F786D] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 5: SMART PREFERENCE OPTIMIZER (Streamlined — removed redundant custom form & reg cards) */}
      {tab === 'wishes' && (
        <div className="space-y-4">
          {wishDiagnostics.warnings.length > 0 && (
            <section className="space-y-2">
              {wishDiagnostics.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2.5 ${
                    w.level === 'high'
                      ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                      : 'bg-[#FFFBEB] border-[#FCD34D] text-[#B45309]'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{w.message}</span>
                </div>
              ))}
            </section>
          )}

          <section className="bg-white border border-[#D7E3DA] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#B45309] flex items-center justify-center shrink-0 mt-0.5">
                  <ListOrdered className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                    SMART PREFERENCE OPTIMIZER · KÉO THẢ HOẶC ĐIỀU CHỈNH THỨ TỰ
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#13241E] mt-0.5">
                    Danh sách nguyện vọng ({workspace.wishes.length} lựa chọn)
                  </h2>
                  <p className="text-xs text-[#5F786D] mt-0.5">
                    Tôn trọng thứ tự yêu thích thực sự của bạn: hệ thống cảnh báo rủi ro nhưng không tự động đẩy trường điểm thấp lên Nguyện vọng 1.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-num shrink-0">
                <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] border border-[#FCD34D] text-[#B45309] font-bold">
                  Mơ ước: {wishDiagnostics.dreamCount}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] font-bold">
                  An toàn TĐ: {wishDiagnostics.safeCount}
                </span>
              </div>
            </div>

            {workspace.wishes.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#F7FAF7] border border-dashed border-[#B8CCC0] text-center text-sm text-[#5F786D]">
                Chưa có nguyện vọng nào. Bạn có thể thêm nhanh bên dưới hoặc nhấn "+ Thêm vào Nguyện vọng" ở tab Phương thức tối ưu.
              </div>
            ) : (
              <div className="space-y-2.5">
                {workspace.wishes.map((w, index) => (
                  <div
                    key={w.id}
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null && dragIndex !== index) {
                        reorderWishIndex(dragIndex, index);
                      }
                      setDragIndex(null);
                    }}
                    className={`p-3.5 rounded-xl border transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-grab active:cursor-grabbing ${
                      dragIndex === index
                        ? 'bg-[#FFFBEB] border-[#D97706]'
                        : 'bg-[#F7FAF7] border-[#E6EFE8] hover:border-[#D97706]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex items-center gap-1.5 pt-0.5 shrink-0">
                        <GripVertical className="w-4 h-4 text-[#8FA99B]" />
                        <span className="w-7 h-7 rounded-lg bg-[#D97706] text-white font-mono-num text-xs font-extrabold flex items-center justify-center">
                          {w.order}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#13241E]">
                            {w.universityName} — {w.majorName}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap bg-white border border-[#D7E3DA] text-[#3D574C]">
                            {w.tier}
                          </span>
                          <VerificationBadge status={w.verificationStatus} />
                        </div>
                        <div className="text-xs text-[#4B6358] mt-1">
                          Phương thức: <strong className="text-[#13241E]">{w.methodLabel}</strong> · Học phí TB ~{w.tuitionMillionAvg} triệu/năm
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1 text-xs font-semibold text-[#3D574C] bg-white px-2.5 py-1.5 rounded-lg border border-[#D7E3DA]">
                        <Heart className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span>Thích:</span>
                        <select
                          value={w.passionLevel}
                          onChange={(e) =>
                            updateWishPassion(w.id, Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                          }
                          aria-label="Mức độ yêu thích"
                          className="font-mono-num font-bold text-[#13241E] bg-white focus:outline-none"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n}/5
                            </option>
                          ))}
                        </select>
                      </label>

                      <button
                        type="button"
                        onClick={() => moveWish(w.id, 'up')}
                        disabled={index === 0}
                        aria-label="Đưa nguyện vọng lên"
                        className="p-1.5 rounded-lg bg-white border border-[#D7E3DA] text-[#3D574C] hover:text-[#13241E] disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveWish(w.id, 'down')}
                        disabled={index === workspace.wishes.length - 1}
                        aria-label="Đưa nguyện vọng xuống"
                        className="p-1.5 rounded-lg bg-white border border-[#D7E3DA] text-[#3D574C] hover:text-[#13241E] disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeWish(w.id)}
                        aria-label="Xóa nguyện vọng"
                        className="p-1.5 rounded-lg bg-white border border-[#D7E3DA] text-[#5F786D] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleAddWishQuick}
              className="pt-3.5 border-t border-[#E6EFE8] grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end"
            >
              <div className="md:col-span-5">
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Chọn Trường & Ngành
                </label>
                <select
                  value={newWishProgramId}
                  onChange={(e) => {
                    const nextP = programs.find((p) => p.id === e.target.value);
                    setNewWishProgramId(e.target.value);
                    if (nextP?.methods[0]) setNewWishMethodId(nextP.methods[0].id);
                  }}
                  className="w-full px-3 py-2 text-xs bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-xl"
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.universityShort} — {p.majorName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4">
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">
                  Phương thức
                </label>
                <select
                  value={newWishMethodId}
                  onChange={(e) => setNewWishMethodId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-xl"
                >
                  {(newWishSelectedProgram?.methods ?? []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.methodLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-1">
                <label className="block text-[11px] font-semibold text-[#3D574C] mb-1">Thích</label>
                <select
                  value={newWishPassion}
                  onChange={(e) =>
                    setNewWishPassion(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                  }
                  className="w-full px-2 py-2 text-xs font-mono-num bg-[#F7FAF7] border border-[#D7E3DA] text-[#13241E] rounded-xl"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n}/5
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2 px-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm NV</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Program Detail Modal */}
      {detailProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1E19]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-white border border-[#D7E3DA] rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#E6EFE8] pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                    {detailProgram.universityShort}
                  </span>
                  <VerificationBadge status={detailProgram.verificationStatus} />
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#13241E] mt-1">
                  {detailProgram.majorName}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#5F786D] mt-1">
                  <span>{detailProgram.location}</span>
                  <span>·</span>
                  <span>Học phí: {detailProgram.tuitionRangeText}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailProgram(null)}
                className="px-3 py-1.5 rounded-lg bg-[#F7FAF7] border border-[#D7E3DA] text-xs font-bold text-[#3D574C] hover:text-[#13241E]"
              >
                Đóng
              </button>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5F786D]">
                Các phương thức xét tuyển & Điểm chuẩn các năm
              </div>
              {detailProgram.methods.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#E6EFE8] space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#13241E]">{m.methodLabel}</span>
                    <VerificationBadge status={m.verificationStatus} />
                  </div>
                  <div className="text-xs text-[#3D574C]">
                    <strong className="text-[#13241E]">Tổ hợp / Bài thi:</strong> {m.subjectCombos.join(', ')}
                  </div>
                  <div className="text-xs text-[#3D574C]">
                    <strong className="text-[#13241E]">Điều kiện:</strong> {m.conditions.join('; ')}
                  </div>
                  <div className="text-xs text-[#3D574C]">
                    <strong className="text-[#13241E]">Công thức:</strong> {m.conversionFormulaText}
                  </div>
                  {m.historicalCutoffs.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {m.historicalCutoffs.map((hc) => (
                        <span
                          key={hc.year}
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#D7E3DA] text-xs font-mono-num font-bold text-[#13241E]"
                        >
                          {hc.year}: {hc.cutoff} ({hc.status})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E6EFE8] flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#5F786D]">
                Nguồn: {detailProgram.sourceName} · Cập nhật: {detailProgram.lastUpdated}
                <a
                  href={detailProgram.admissionSchemeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 ml-2 text-[#B45309] font-bold hover:underline"
                >
                  <span>Cổng tuyển sinh trường</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedProgramId(detailProgram.id);
                  setDetailProgram(null);
                  setTab('matching');
                }}
                className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl"
              >
                Phân tích bằng Smart Method Matching
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
