import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  HeartPulse,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  computeSurveySummary,
  exportSurveyToCsv,
  exportSurveyToExcel,
  exportSurveyToPdf,
  getSourceLabel,
} from '../services/exportService';

type AdminTab = 'analytics' | 'waves-data' | 'export';

export function SurveyAdminView() {
  const {
    activeAccount,
    surveyWaves,
    surveyEntries,
    createSurveyWave,
    toggleWaveStatus,
    deleteSurveyEntryAdmin,
  } = useWorkspace();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [waveFilter, setWaveFilter] = useState<string>('all');
  const [phaseFilter, setPhaseFilter] = useState<'all' | 'Trước sử dụng' | 'Sau sử dụng'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'career-test' | 'journey-checkin' | 'wave-survey'>('all');
  const [supportOnly, setSupportOnly] = useState<boolean>(false);
  const [searchCode, setSearchCode] = useState('');

  const [waveTitle, setWaveTitle] = useState('');
  const [waveGroup, setWaveGroup] = useState('Khối 12 · Nhóm nghiên cứu KHKT');
  const [waveTarget, setWaveTarget] = useState(60);
  const [waveDesc, setWaveDesc] = useState('');

  const [exportMode, setExportMode] = useState<'aggregate' | 'detailed'>('detailed');
  const [exportPurpose, setExportPurpose] = useState(
    'Phân tích chỉ số phục vụ & định hướng xét tuyển cho Tổ tâm lý học đường'
  );
  const [exportMessage, setExportMessage] = useState('');

  const isAuthorized = activeAccount?.role === 'teacher' || activeAccount?.role === 'admin';

  const filteredEntries = useMemo(() => {
    return surveyEntries.filter((e) => {
      if (waveFilter !== 'all' && e.waveId !== waveFilter) return false;
      if (phaseFilter !== 'all' && e.phase !== phaseFilter) return false;
      if (sourceFilter !== 'all' && e.sourceType !== sourceFilter) return false;
      if (supportOnly && !e.needsPsychologySupport && e.hesitationLevel < 4) return false;
      if (searchCode.trim() && !e.participantCode.toLowerCase().includes(searchCode.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [surveyEntries, waveFilter, phaseFilter, sourceFilter, supportOnly, searchCode]);

  const summary = useMemo(() => computeSurveySummary(filteredEntries), [filteredEntries]);
  const prioritySupportEntries = useMemo(
    () =>
      filteredEntries.filter((e) => e.needsPsychologySupport || e.hesitationLevel >= 4),
    [filteredEntries]
  );

  const comparisonChartData = [
    {
      metric: 'Số PA cân nhắc',
      truoc: summary.avgPreOptions,
      sau: summary.avgPostOptions,
    },
    {
      metric: 'Đổi lựa chọn',
      truoc: summary.avgPreChanges,
      sau: summary.avgPostChanges,
    },
    {
      metric: 'Phân vân (1–5)',
      truoc: summary.avgPreHesitation,
      sau: summary.avgPostHesitation,
    },
    {
      metric: 'Tự tin (1–5)',
      truoc: summary.avgPreConfidence,
      sau: summary.avgPostConfidence,
    },
  ];

  if (!isAuthorized) {
    return (
      <div className="bg-white border border-[#D7E3DB] rounded-2xl p-7 text-center space-y-2.5">
        <Lock className="w-7 h-7 text-[#D97706] mx-auto" />
        <h1 className="font-display text-lg font-bold text-[#13241E]">
          Khu vực phân quyền dành cho Giáo viên / Tổ tư vấn
        </h1>
        <p className="text-sm text-[#4A655A]">
          Tài khoản học sinh không được phép truy cập dữ liệu khảo sát tổng hợp của người khác.
        </p>
      </div>
    );
  }

  const handleCreateWave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waveTitle.trim()) return;
    createSurveyWave({
      title: waveTitle.trim(),
      schoolGroup: waveGroup.trim() || 'Khối 12',
      status: 'Đang mở',
      targetCount: waveTarget,
      description: waveDesc.trim() || 'Đợt thu thập dữ liệu hành vi trước/sau khi dùng Smart UniChoice.',
    });
    setWaveTitle('');
    setWaveDesc('');
  };

  const handleExport = (format: 'xlsx' | 'csv' | 'pdf') => {
    if (exportMode === 'detailed' && !exportPurpose.trim()) {
      setExportMessage('Vui lòng ghi rõ mục đích sử dụng trước khi xuất dữ liệu chi tiết.');
      return;
    }
    const meta = {
      exportedBy: activeAccount.fullName,
      purpose: exportPurpose.trim() || 'Thống kê học đường',
    };
    if (format === 'xlsx') {
      exportSurveyToExcel(exportMode, filteredEntries, surveyWaves, meta);
    } else if (format === 'csv') {
      exportSurveyToCsv(exportMode, filteredEntries, surveyWaves);
    } else {
      exportSurveyToPdf(exportMode, filteredEntries, surveyWaves, meta);
    }
    setExportMessage(
      `Đã tạo và tải xuống tệp ${format.toUpperCase()} (${exportMode === 'aggregate' ? 'Tổng hợp' : 'Chi tiết ẩn danh'}).`
    );
  };

  return (
    <div className="space-y-5">
      {/* Deep Pine Hero Header + Golden-Amber Highlights */}
      <header className="relative overflow-hidden bg-[#132A24] text-[#F8FAF8] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[#23453B]">
        <svg
          aria-hidden="true"
          viewBox="0 0 240 160"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-36 w-52 opacity-20 hidden lg:block"
        >
          <rect x="20" y="90" width="24" height="50" rx="6" fill="#2E574A" />
          <rect x="58" y="64" width="24" height="76" rx="6" fill="#34D399" fillOpacity="0.65" />
          <rect x="96" y="42" width="24" height="98" rx="6" fill="#F59E0B" fillOpacity="0.7" />
          <rect x="134" y="24" width="24" height="116" rx="6" fill="#FB923C" fillOpacity="0.9" />
          <path d="M18 82 L70 54 L108 36 L146 18 L195 26" fill="none" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" />
          <circle cx="195" cy="26" r="5" fill="#F59E0B" />
        </svg>

        <div className="relative z-10 flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#FBBF24] flex items-center justify-center shrink-0">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBBF24]">
              TỔ TÂM LÝ HỌC ĐƯỜNG · GIÁO VIÊN & PHÂN TÍCH HÀNH VI
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              Survey & Data Management
            </h1>
            <p className="text-xs sm:text-sm text-[#B7CEC3] mt-1 max-w-2xl">
              Quản lý đợt khảo sát, theo dõi chỉ số phục vụ và xuất báo cáo Excel, CSV, PDF ẩn danh cho Tổ tâm lý học đường.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-1.5 p-1 bg-[#0E201B] border border-[#23453B] rounded-xl self-start lg:self-auto shrink-0">
          {[
            { id: 'analytics' as AdminTab, label: 'Thống kê & Triage', icon: BarChart3 },
            { id: 'waves-data' as AdminTab, label: 'Đợt & Dữ liệu', icon: Users },
            { id: 'export' as AdminTab, label: 'Xuất Excel / CSV / PDF', icon: Download },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#D97706] text-white'
                    : 'text-[#B7CEC3] hover:text-white hover:bg-[#1D3B32]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Filter Bar */}
      <div className="bg-white border border-[#D7E3DB] rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center gap-2.5 shadow-xs">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#13241E]">
          <Filter className="w-3.5 h-3.5 text-[#D97706]" />
          <span>Lọc dữ liệu:</span>
        </div>
        <select
          value={waveFilter}
          onChange={(e) => setWaveFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs border border-[#D7E3DB] rounded-lg bg-[#F7FAF7] text-[#13241E] focus:outline-none focus:border-[#D97706]"
        >
          <option value="all">Tất cả đợt khảo sát ({surveyWaves.length})</option>
          {surveyWaves.map((w) => (
            <option key={w.id} value={w.id}>
              {w.title}
            </option>
          ))}
        </select>
        <select
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value as typeof phaseFilter)}
          className="px-2.5 py-1.5 text-xs border border-[#D7E3DB] rounded-lg bg-[#F7FAF7] text-[#13241E] focus:outline-none focus:border-[#D97706]"
        >
          <option value="all">Cả Trước & Sau sử dụng</option>
          <option value="Trước sử dụng">Chỉ Trước sử dụng</option>
          <option value="Sau sử dụng">Chỉ Sau sử dụng</option>
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
          className="px-2.5 py-1.5 text-xs border border-[#D7E3DB] rounded-lg bg-[#F7FAF7] text-[#13241E] focus:outline-none focus:border-[#D97706]"
        >
          <option value="all">Mọi nguồn dữ liệu</option>
          <option value="career-test">Từ Test định hướng</option>
          <option value="journey-checkin">Từ Chỉ số & Nhật ký</option>
          <option value="wave-survey">Từ Khảo sát đợt</option>
        </select>
        <button
          type="button"
          onClick={() => setSupportOnly((v) => !v)}
          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
            supportOnly
              ? 'bg-[#EA580C] border-[#EA580C] text-white'
              : 'bg-[#F7FAF7] border-[#D7E3DB] text-[#4A655A] hover:text-[#13241E] hover:border-[#D97706]'
          }`}
        >
          {supportOnly ? 'Đang lọc: Cần hỗ trợ TL' : 'Cần hỗ trợ TL / Phân vân ≥4'}
        </button>
        <input
          type="text"
          value={searchCode}
          onChange={(e) => setSearchCode(e.target.value)}
          placeholder="Tìm mã ẩn danh (HS-...)"
          className="px-2.5 py-1.5 text-xs bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] placeholder-[#7C9388] rounded-lg w-40 focus:outline-none focus:border-[#D97706]"
        />
        <span className="ml-auto text-xs font-mono-num font-bold text-[#B45309]">
          {filteredEntries.length} bản ghi · {summary.totalParticipants} mã HS
        </span>
      </div>

      {/* TAB 1: ANALYTICS DASHBOARD */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            {[
              {
                label: 'Tổng HS tham gia',
                value: `${summary.totalParticipants} mã`,
              },
              {
                label: 'Phân vân TB (Trước→Sau)',
                value: `${summary.avgPreHesitation} → ${summary.avgPostHesitation}`,
              },
              {
                label: 'Tự tin TB (Trước→Sau)',
                value: `${summary.avgPreConfidence} → ${summary.avgPostConfidence}`,
              },
              {
                label: 'Hài lòng phục vụ TB',
                value: summary.avgServiceSatisfaction ? `${summary.avgServiceSatisfaction}/5` : '—',
              },
              {
                label: 'Thời gian test TB',
                value: summary.avgTestDurationMinutes ? `${summary.avgTestDurationMinutes}p` : '—',
              },
              {
                label: 'Cần hỗ trợ Tổ tâm lý',
                value: `${summary.supportNeededCount} lượt`,
                highlight: true,
              },
            ].map((card) => (
              <div
                key={card.label}
                className={`rounded-2xl p-3.5 border shadow-xs ${
                  card.highlight
                    ? 'bg-[#FFFBEB] border-[#FCD34D]'
                    : 'bg-white border-[#D7E3DB]'
                }`}
              >
                <div className="text-[11px] font-medium text-[#4A655A]">{card.label}</div>
                <div
                  className={`font-mono-num text-base sm:text-lg font-extrabold mt-1 ${
                    card.highlight ? 'text-[#C2410C]' : 'text-[#13241E]'
                  }`}
                >
                  {card.value}
                </div>
              </div>
            ))}
          </div>

          <section className="bg-white border border-[#D7E3DB] rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] border border-[#FCD34D] text-[#D97706] flex items-center justify-center shrink-0 mt-0.5">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#13241E]">
                    So sánh Trước và Sau khi sử dụng Smart UniChoice
                  </h2>
                  <p className="text-xs text-[#4A655A]">
                    Dữ liệu tổng hợp từ các lượt test định hướng, nhật ký hành vi và phiếu khảo sát ẩn danh.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    exportSurveyToExcel('detailed', filteredEntries, surveyWaves, {
                      exportedBy: activeAccount.fullName,
                      purpose: exportPurpose,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7FAF7] border border-[#D7E3DB] hover:border-[#0F766E] text-[#13241E] text-xs font-bold rounded-xl whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>Xuất Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportSurveyToPdf('detailed', filteredEntries, surveyWaves, {
                      exportedBy: activeAccount.fullName,
                      purpose: exportPurpose,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-xl whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Xuất PDF</span>
                </button>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4EDE7" />
                  <XAxis dataKey="metric" tick={{ fontSize: 12, fill: '#3D574C' }} stroke="#CBD5E1" />
                  <YAxis tick={{ fontSize: 12, fill: '#4A655A' }} stroke="#CBD5E1" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#D7E3DB',
                      borderRadius: '12px',
                      color: '#13241E',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: '#13241E' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#1F352D' }} />
                  <Bar dataKey="truoc" name="Trước sử dụng" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="sau" name="Sau sử dụng" fill="#D97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* School Psychology Priority Support Triage */}
          <section className="bg-white border border-[#D7E3DB] rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] border border-[#FDBA74] text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#13241E]">
                    Danh sách ưu tiên hỗ trợ của Tổ tâm lý học đường ({prioritySupportEntries.length})
                  </h2>
                  <p className="text-xs text-[#4A655A]">
                    Các mã học sinh ẩn danh đánh dấu cần hỗ trợ thêm hoặc có mức phân vân ≥ 4/5 khi làm test.
                  </p>
                </div>
              </div>
              {prioritySupportEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    exportSurveyToExcel('detailed', prioritySupportEntries, surveyWaves, {
                      exportedBy: activeAccount.fullName,
                      purpose: 'Danh sách mã HS cần Tổ tâm lý học đường ưu tiên hỗ trợ',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Xuất danh sách ưu tiên (.xlsx)</span>
                </button>
              )}
            </div>

            {prioritySupportEntries.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>Hiện không có bản ghi nào trong bộ lọc có mức phân vân cao hoặc yêu cầu hỗ trợ gấp.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {prioritySupportEntries.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-sm font-bold text-[#13241E]">
                        {item.participantCode} · {item.grade}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C2410C]">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Phân vân {item.hesitationLevel}/5</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#3D574C] font-medium">{item.topConfusionArea}</p>
                    <div className="text-[11px] text-[#647B71] flex flex-wrap items-center gap-2">
                      <span>{getSourceLabel(item.sourceType)}</span>
                      <span>·</span>
                      <span>{item.suggestedGroupNames?.join(', ') || 'Đang khám phá nhóm ngành'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: SURVEY WAVES & DATA TABLE */}
      {tab === 'waves-data' && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateWave}
            className="bg-white border border-[#D7E3DB] rounded-2xl p-5 space-y-4 shadow-xs"
          >
            <h2 className="text-sm sm:text-base font-bold text-[#13241E] flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#FFFBEB] border border-[#FCD34D] text-[#D97706] flex items-center justify-center shrink-0">
                <Plus className="w-4 h-4" />
              </span>
              <span>Tạo đợt khảo sát mới</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={waveTitle}
                onChange={(e) => setWaveTitle(e.target.value)}
                placeholder="Tên đợt khảo sát (ví dụ: Đợt 3 · Tháng 1/2027)"
                className="sm:col-span-2 px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] placeholder-[#7C9388] rounded-lg focus:outline-none focus:border-[#D97706]"
              />
              <input
                type="text"
                value={waveGroup}
                onChange={(e) => setWaveGroup(e.target.value)}
                placeholder="Nhóm lớp / Trường"
                className="px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] placeholder-[#7C9388] rounded-lg focus:outline-none focus:border-[#D97706]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="number"
                min="5"
                value={waveTarget}
                onChange={(e) => setWaveTarget(Number(e.target.value))}
                className="px-3 py-2 text-sm font-mono-num bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
              />
              <input
                type="text"
                value={waveDesc}
                onChange={(e) => setWaveDesc(e.target.value)}
                placeholder="Mô tả mục tiêu đợt khảo sát..."
                className="sm:col-span-2 px-3 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] placeholder-[#7C9388] rounded-lg focus:outline-none focus:border-[#D97706]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
              >
                Tạo đợt khảo sát
              </button>
            </div>

            <div className="pt-3 border-t border-[#E4EDE7] grid grid-cols-1 md:grid-cols-2 gap-3">
              {surveyWaves.map((w) => (
                <div
                  key={w.id}
                  className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#D7E3DB] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#13241E]">{w.title}</div>
                    <div className="text-xs text-[#4A655A] mt-0.5">
                      {w.schoolGroup} · Tạo ngày {w.createdAt} · Mục tiêu {w.targetCount} HS
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleWaveStatus(w.id)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg shrink-0 border ${
                      w.status === 'Đang mở'
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#0F766E]'
                        : 'bg-white border-[#D7E3DB] text-[#647B71]'
                    }`}
                  >
                    {w.status}
                  </button>
                </div>
              ))}
            </div>
          </form>

          {/* Participant Table (Anonymized) */}
          <section className="bg-white border border-[#D7E3DB] rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm sm:text-base font-bold text-[#13241E] flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#0F766E] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
                <span>Danh sách bản ghi khảo sát (Mã hóa danh tính)</span>
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#D7E3DB] text-[#4A655A]">
                    <th className="py-2.5 px-2">Mã HS</th>
                    <th className="py-2.5 px-2">Nguồn</th>
                    <th className="py-2.5 px-2">Giai đoạn</th>
                    <th className="py-2.5 px-2">Khối</th>
                    <th className="py-2.5 px-2 text-right">PA</th>
                    <th className="py-2.5 px-2 text-right">Test</th>
                    <th className="py-2.5 px-2 text-right">Phân vân</th>
                    <th className="py-2.5 px-2 text-right">Tự tin</th>
                    <th className="py-2.5 px-2 text-right">Hài lòng</th>
                    <th className="py-2.5 px-2">Hỗ trợ TL</th>
                    <th className="py-2.5 px-2">Băn khoăn / Định hướng</th>
                    <th className="py-2.5 px-2 text-right">Xóa</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry) => (
                    <tr key={entry.id} className="border-b border-[#E4EDE7] hover:bg-[#F7FAF7] text-[#1F352D]">
                      <td className="py-2.5 px-2 font-mono-num font-bold text-[#B45309]">
                        {entry.participantCode}
                      </td>
                      <td className="py-2.5 px-2 text-[#3D574C] whitespace-nowrap">
                        {getSourceLabel(entry.sourceType)}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            entry.phase === 'Sau sử dụng' ? 'text-[#0F766E]' : 'text-[#647B71]'
                          }`}
                        >
                          {entry.phase}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-[#4A655A] whitespace-nowrap">{entry.grade}</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{entry.optionsConsidered}</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">
                        {entry.testDurationSeconds ? `${entry.testDurationSeconds}s` : `${entry.decisionMinutes}p`}
                      </td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{entry.hesitationLevel}/5</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{entry.confidenceLevel}/5</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">
                        {entry.serviceSatisfaction ? `${entry.serviceSatisfaction}/5` : '—'}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        {entry.needsPsychologySupport ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#C2410C]">
                            <AlertCircle className="w-3 h-3" />
                            <span>Cần hỗ trợ</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-[#0F766E]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Ổn định</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-[#4A655A] max-w-xs truncate">
                        {entry.topConfusionArea}
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteSurveyEntryAdmin(entry.id)}
                          aria-label={`Xóa bản ghi ${entry.participantCode}`}
                          className="p-1 text-[#7C9388] hover:text-[#C2410C]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: EXPORT EXCEL / CSV / PDF */}
      {tab === 'export' && (
        <div className="bg-white border border-[#D7E3DB] rounded-2xl p-5 space-y-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-[#D97706] flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#13241E]">
                Xuất báo cáo dữ liệu cho Tổ tâm lý học đường
              </h2>
              <p className="text-xs text-[#4A655A]">
                Chọn chế độ tổng hợp hoặc chi tiết ẩn danh theo định dạng Excel, CSV hoặc PDF
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]">
            <ShieldCheck className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
            <div className="text-xs text-[#1F352D] leading-relaxed">
              <strong className="text-[#13241E]">Bảo mật dữ liệu học sinh THPT:</strong> Tất cả tệp xuất ra đều ẩn danh hóa tên thật bằng mã người tham gia (<code className="font-mono-num text-[#0F766E] font-bold">HS-xxx</code>) và chỉ bao gồm bản ghi có xác nhận đồng ý thu thập.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setExportMode('aggregate')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                exportMode === 'aggregate'
                  ? 'border-[#D97706] bg-[#FFFBEB]'
                  : 'border-[#D7E3DB] bg-[#F7FAF7] hover:border-[#B45309]/50'
              }`}
            >
              <div className="text-sm font-bold text-[#13241E]">1. Xuất dữ liệu tổng hợp</div>
              <p className="text-xs text-[#4A655A] mt-1">
                Số lượng người tham gia, các chỉ số trung bình (phân vân, tự tin, số phương án, thời gian) và bảng so sánh Trước / Sau sử dụng.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setExportMode('detailed')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                exportMode === 'detailed'
                  ? 'border-[#D97706] bg-[#FFFBEB]'
                  : 'border-[#D7E3DB] bg-[#F7FAF7] hover:border-[#B45309]/50'
              }`}
            >
              <div className="text-sm font-bold text-[#13241E]">2. Xuất dữ liệu chi tiết (ẩn danh)</div>
              <p className="text-xs text-[#4A655A] mt-1">
                Mã người tham gia, thời gian khảo sát, kết quả tự đánh giá, 5 chỉ số hành vi chi tiết cho từng lượt trước và sau.
              </p>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F352D] mb-1.5">
              Mục đích sử dụng dữ liệu (ghi trên tiêu đề báo cáo)
            </label>
            <input
              type="text"
              value={exportPurpose}
              onChange={(e) => setExportPurpose(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] rounded-lg focus:outline-none focus:border-[#D97706]"
            />
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleExport('xlsx')}
              className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-bold rounded-xl inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Xuất Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => handleExport('csv')}
              className="px-4 py-2 bg-[#F7FAF7] border border-[#D7E3DB] hover:border-[#0F766E] text-[#13241E] text-xs sm:text-sm font-bold rounded-xl inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4 text-[#0F766E]" />
              <span>Xuất CSV (.csv)</span>
            </button>
            <button
              type="button"
              onClick={() => handleExport('pdf')}
              className="px-4 py-2 bg-[#F7FAF7] border border-[#D7E3DB] hover:border-[#EA580C] text-[#13241E] text-xs sm:text-sm font-bold rounded-xl inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <FileText className="w-4 h-4 text-[#EA580C]" />
              <span>Xuất PDF (.pdf)</span>
            </button>
          </div>

          {exportMessage && (
            <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46]">
              {exportMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
