import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { BehavioralSurveyEntry, SurveyWave } from '../types';

export interface SurveyAggregateSummary {
  totalParticipants: number;
  preCount: number;
  postCount: number;
  avgPreOptions: number;
  avgPostOptions: number;
  avgPreHesitation: number;
  avgPostHesitation: number;
  avgPreConfidence: number;
  avgPostConfidence: number;
  avgPreChanges: number;
  avgPostChanges: number;
  avgPreMinutes: number;
  avgPostMinutes: number;
  avgServiceSatisfaction: number;
  avgTestDurationMinutes: number;
  supportNeededCount: number;
  highHesitationCount: number;
  careerTestCount: number;
}

export function getSourceLabel(sourceType?: BehavioralSurveyEntry['sourceType']): string {
  switch (sourceType) {
    case 'career-test':
      return 'Trắc nghiệm định hướng';
    case 'journey-checkin':
      return 'Decision Journey';
    case 'wave-survey':
      return 'Khảo sát đợt';
    default:
      return 'Khảo sát hành vi';
  }
}

export function computeSurveySummary(entries: BehavioralSurveyEntry[]): SurveyAggregateSummary {
  const pre = entries.filter((e) => e.phase === 'Trước sử dụng');
  const post = entries.filter((e) => e.phase === 'Sau sử dụng');

  const avg = (list: BehavioralSurveyEntry[], fn: (e: BehavioralSurveyEntry) => number) =>
    list.length === 0
      ? 0
      : Number((list.reduce((s, item) => s + fn(item), 0) / list.length).toFixed(2));

  const ratedEntries = entries.filter((e) => typeof e.serviceSatisfaction === 'number');
  const timedEntries = entries.filter((e) => typeof e.testDurationSeconds === 'number');

  return {
    totalParticipants: new Set(entries.map((e) => e.participantCode)).size,
    preCount: pre.length,
    postCount: post.length,
    avgPreOptions: avg(pre, (e) => e.optionsConsidered),
    avgPostOptions: avg(post, (e) => e.optionsConsidered),
    avgPreHesitation: avg(pre, (e) => e.hesitationLevel),
    avgPostHesitation: avg(post, (e) => e.hesitationLevel),
    avgPreConfidence: avg(pre, (e) => e.confidenceLevel),
    avgPostConfidence: avg(post, (e) => e.confidenceLevel),
    avgPreChanges: avg(pre, (e) => e.choiceChangesCount),
    avgPostChanges: avg(post, (e) => e.choiceChangesCount),
    avgPreMinutes: avg(pre, (e) => e.decisionMinutes),
    avgPostMinutes: avg(post, (e) => e.decisionMinutes),
    avgServiceSatisfaction:
      ratedEntries.length === 0
        ? 0
        : Number(
            (
              ratedEntries.reduce((s, e) => s + (e.serviceSatisfaction ?? 0), 0) /
              ratedEntries.length
            ).toFixed(2)
          ),
    avgTestDurationMinutes:
      timedEntries.length === 0
        ? 0
        : Number(
            (
              timedEntries.reduce((s, e) => s + (e.testDurationSeconds ?? 0), 0) /
              timedEntries.length /
              60
            ).toFixed(2)
          ),
    supportNeededCount: entries.filter((e) => e.needsPsychologySupport).length,
    highHesitationCount: entries.filter((e) => e.hesitationLevel >= 4).length,
    careerTestCount: entries.filter((e) => e.sourceType === 'career-test').length,
  };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportSurveyToExcel(
  mode: 'aggregate' | 'detailed',
  entries: BehavioralSurveyEntry[],
  waves: SurveyWave[],
  meta: { exportedBy: string; purpose: string }
) {
  const wb = XLSX.utils.book_new();
  const summary = computeSurveySummary(entries);
  const nowStr = new Date().toLocaleString('vi-VN');

  const summaryRows = [
    ['BÁO CÁO TỔNG HỢP KHẢO SÁT & CHỈ SỐ PHỤC VỤ TỔ TÂM LÝ HỌC ĐƯỜNG', '', '', ''],
    ['Thời gian xuất', nowStr, 'Người xuất', meta.exportedBy],
    ['Mục đích sử dụng', meta.purpose, 'Chế độ dữ liệu', 'Ẩn danh mã học sinh'],
    ['', '', '', ''],
    ['Chỉ số hành vi & phục vụ (GP2)', 'Trước sử dụng', 'Sau sử dụng', 'Chênh lệch / Tổng'],
    [
      'Số phương án cân nhắc TB',
      summary.avgPreOptions,
      summary.avgPostOptions,
      Number((summary.avgPostOptions - summary.avgPreOptions).toFixed(2)),
    ],
    [
      'Thời gian ra quyết định TB (phút)',
      summary.avgPreMinutes,
      summary.avgPostMinutes,
      Number((summary.avgPostMinutes - summary.avgPreMinutes).toFixed(2)),
    ],
    [
      'Tần suất thay đổi lựa chọn TB',
      summary.avgPreChanges,
      summary.avgPostChanges,
      Number((summary.avgPostChanges - summary.avgPreChanges).toFixed(2)),
    ],
    [
      'Mức độ phân vân TB (1–5)',
      summary.avgPreHesitation,
      summary.avgPostHesitation,
      Number((summary.avgPostHesitation - summary.avgPreHesitation).toFixed(2)),
    ],
    [
      'Mức độ tự tin TB (1–5)',
      summary.avgPreConfidence,
      summary.avgPostConfidence,
      Number((summary.avgPostConfidence - summary.avgPreConfidence).toFixed(2)),
    ],
    ['', '', '', ''],
    ['CHỈ SỐ PHỤC VỤ TỔ TÂM LÝ HỌC ĐƯỜNG', 'Giá trị', 'Đơn vị / Ghi chú', ''],
    ['Mức độ hữu ích / hài lòng phục vụ TB', summary.avgServiceSatisfaction || '—', 'Thang 1–5', ''],
    ['Thời gian làm test định hướng TB', summary.avgTestDurationMinutes || '—', 'Phút / lượt test', ''],
    ['Số lượt cần Tổ tâm lý hỗ trợ thêm', summary.supportNeededCount, `Trên ${entries.length} bản ghi`, ''],
    ['Số lượt phân vân cao (≥ 4/5)', summary.highHesitationCount, 'Cần ưu tiên theo dõi', ''],
    ['Tổng lượt làm test định hướng', summary.careerTestCount, `${summary.totalParticipants} mã HS`, ''],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 40 }, { wch: 18 }, { wch: 22 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Tong_hop');

  if (mode === 'detailed') {
    const waveMap = new Map(waves.map((w) => [w.id, w.title]));
    const detailRows = entries.map((e) => ({
      'Mã người tham gia (Ẩn danh)': e.participantCode,
      'Nguồn ghi nhận': getSourceLabel(e.sourceType),
      'Đợt khảo sát': waveMap.get(e.waveId) ?? e.waveId,
      'Thời gian khảo sát': new Date(e.submittedAt).toLocaleString('vi-VN'),
      'Giai đoạn': e.phase,
      'Khối lớp': e.grade,
      'Thời gian làm test (giây)': e.testDurationSeconds ?? '—',
      'Số phương án cân nhắc': e.optionsConsidered,
      'Thời gian ra quyết định (phút)': e.decisionMinutes,
      'Số lần thay đổi lựa chọn': e.choiceChangesCount,
      'Mức độ phân vân (1-5)': e.hesitationLevel,
      'Mức độ tự tin (1-5)': e.confidenceLevel,
      'Hài lòng / hữu ích phục vụ (1-5)': e.serviceSatisfaction ?? '—',
      'Cần Tổ tâm lý hỗ trợ': e.needsPsychologySupport ? 'Cần hỗ trợ' : 'Không',
      'Nhóm ngành định hướng': (e.suggestedGroupNames ?? []).join('; '),
      'Ngành quan tâm': (e.selectedMajorNames ?? []).join('; '),
      'Trường quan tâm': (e.selectedUniversityShorts ?? []).join('; '),
      'Khu vực / Học phí': [e.preferredRegion, e.financialCondition].filter(Boolean).join(' · '),
      'Điểm băn khoăn chính': e.topConfusionArea,
      'Tự đánh giá': e.selfAssessmentNote,
      'Đồng ý nghiên cứu': e.consentGranted ? 'Có' : 'Không',
    }));
    const wsDetail = XLSX.utils.json_to_sheet(detailRows);
    XLSX.utils.book_append_sheet(wb, wsDetail, 'Chi_tiet_an_danh');
  }

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(
    wb,
    `SmartUniChoice_ToTamLy_${mode === 'aggregate' ? 'TongHop' : 'ChiTiet'}_${stamp}.xlsx`
  );
}

export function exportSurveyToCsv(
  mode: 'aggregate' | 'detailed',
  entries: BehavioralSurveyEntry[],
  waves: SurveyWave[]
) {
  const waveMap = new Map(waves.map((w) => [w.id, w.title]));
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  let lines: string[] = [];

  if (mode === 'aggregate') {
    const s = computeSurveySummary(entries);
    lines = [
      ['Chỉ số', 'Trước sử dụng', 'Sau sử dụng', 'Tổng mã tham gia'].map(escapeCsv).join(','),
      ['Số phương án cân nhắc TB', s.avgPreOptions, s.avgPostOptions, s.totalParticipants]
        .map(escapeCsv)
        .join(','),
      ['Thời gian ra quyết định TB (phút)', s.avgPreMinutes, s.avgPostMinutes, s.totalParticipants]
        .map(escapeCsv)
        .join(','),
      ['Tần suất thay đổi lựa chọn TB', s.avgPreChanges, s.avgPostChanges, s.totalParticipants]
        .map(escapeCsv)
        .join(','),
      ['Mức độ phân vân TB (1-5)', s.avgPreHesitation, s.avgPostHesitation, s.totalParticipants]
        .map(escapeCsv)
        .join(','),
      ['Mức độ tự tin TB (1-5)', s.avgPreConfidence, s.avgPostConfidence, s.totalParticipants]
        .map(escapeCsv)
        .join(','),
      ['Hài lòng phục vụ TB (1-5)', s.avgServiceSatisfaction, s.avgServiceSatisfaction, s.totalParticipants]
        .map(escapeCsv)
        .join(','),
      ['Số lượt cần Tổ tâm lý hỗ trợ', s.supportNeededCount, `${entries.length} bản ghi`, s.totalParticipants]
        .map(escapeCsv)
        .join(','),
    ];
  } else {
    const headers = [
      'Mã người tham gia',
      'Nguồn ghi nhận',
      'Đợt khảo sát',
      'Thời gian khảo sát',
      'Giai đoạn',
      'Khối lớp',
      'Thời gian làm test (giây)',
      'Số phương án',
      'Thời gian (phút)',
      'Tần suất đổi lựa chọn',
      'Phân vân (1-5)',
      'Tự tin (1-5)',
      'Hài lòng phục vụ (1-5)',
      'Cần hỗ trợ Tổ tâm lý',
      'Nhóm ngành định hướng',
      'Ngành quan tâm',
      'Điểm băn khoăn chính',
      'Nội dung tự đánh giá',
    ];
    lines = [
      headers.map(escapeCsv).join(','),
      ...entries.map((e) =>
        [
          e.participantCode,
          getSourceLabel(e.sourceType),
          waveMap.get(e.waveId) ?? e.waveId,
          new Date(e.submittedAt).toLocaleString('vi-VN'),
          e.phase,
          e.grade,
          e.testDurationSeconds ?? '',
          e.optionsConsidered,
          e.decisionMinutes,
          e.choiceChangesCount,
          e.hesitationLevel,
          e.confidenceLevel,
          e.serviceSatisfaction ?? '',
          e.needsPsychologySupport ? 'Có' : 'Không',
          (e.suggestedGroupNames ?? []).join(' | '),
          (e.selectedMajorNames ?? []).join(' | '),
          e.topConfusionArea,
          e.selfAssessmentNote,
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];
  }

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerBlobDownload(
    blob,
    `SmartUniChoice_ToTamLy_${mode === 'aggregate' ? 'TongHop' : 'ChiTiet'}_${stamp}.csv`
  );
}

export function exportSurveyToPdf(
  mode: 'aggregate' | 'detailed',
  entries: BehavioralSurveyEntry[],
  waves: SurveyWave[],
  meta: { exportedBy: string; purpose: string }
) {
  const summary = computeSurveySummary(entries);
  const waveMap = new Map(waves.map((w) => [w.id, w.title]));
  const canvas = document.createElement('canvas');
  const scale = 2;
  const pageW = 794; // A4 width at 96dpi
  const pageH = 1123;
  canvas.width = pageW * scale;
  canvas.height = pageH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const nowStr = new Date().toLocaleString('vi-VN');

  const drawHeader = () => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pageW, pageH);

    // Navy top header bar
    ctx.fillStyle = '#0F294A';
    ctx.fillRect(0, 0, pageW, 96);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SMART UNICHOICE — BÁO CÁO CHỈ SỐ PHỤC VỤ & TÂM LÝ HỌC ĐƯỜNG', 40, 38);
    ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(
      `Chế độ: ${mode === 'aggregate' ? 'Tổng hợp trước & sau' : 'Chi tiết ẩn danh'}  |  Người xuất: ${meta.exportedBy}  |  Thời gian: ${nowStr}`,
      40,
      62
    );
    ctx.fillText(`Mục đích: ${meta.purpose}`, 40, 80);
  };

  drawHeader();

  // Summary KPI table
  let y = 130;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('1. Chỉ số hành vi & Mức độ phục vụ (Trước & Sau sử dụng)', 40, y);
  y += 20;

  const summaryTable = [
    ['Chỉ số theo dõi', 'Trước sử dụng', 'Sau sử dụng', 'Biến động / Ghi nhận'],
    [
      'Số phương án cân nhắc TB',
      String(summary.avgPreOptions),
      String(summary.avgPostOptions),
      `${(summary.avgPostOptions - summary.avgPreOptions).toFixed(2)}`,
    ],
    [
      'Thời gian ra quyết định TB (phút)',
      String(summary.avgPreMinutes),
      String(summary.avgPostMinutes),
      `${(summary.avgPostMinutes - summary.avgPreMinutes).toFixed(2)}`,
    ],
    [
      'Tần suất thay đổi lựa chọn TB',
      String(summary.avgPreChanges),
      String(summary.avgPostChanges),
      `${(summary.avgPostChanges - summary.avgPreChanges).toFixed(2)}`,
    ],
    [
      'Mức độ phân vân TB (thang 1–5)',
      String(summary.avgPreHesitation),
      String(summary.avgPostHesitation),
      `${(summary.avgPostHesitation - summary.avgPreHesitation).toFixed(2)}`,
    ],
    [
      'Mức độ tự tin TB (thang 1–5)',
      String(summary.avgPreConfidence),
      String(summary.avgPostConfidence),
      `${(summary.avgPostConfidence - summary.avgPreConfidence).toFixed(2)}`,
    ],
    [
      'Hài lòng / Hữu ích phục vụ TB (1–5)',
      '—',
      String(summary.avgServiceSatisfaction || '—'),
      `${summary.careerTestCount} lượt test`,
    ],
    [
      'Cần Tổ tâm lý hỗ trợ / Phân vân ≥4',
      `${summary.supportNeededCount} lượt`,
      `${summary.highHesitationCount} lượt`,
      `Tổng ${summary.totalParticipants} mã HS`,
    ],
  ];

  summaryTable.forEach((row, idx) => {
    const isHead = idx === 0;
    ctx.fillStyle = isHead ? '#EFF6FF' : idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    ctx.fillRect(40, y, pageW - 80, 26);
    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(40, y, pageW - 80, 26);
    ctx.fillStyle = isHead ? '#0F294A' : '#0F172A';
    ctx.font = isHead
      ? '700 12px "Plus Jakarta Sans", sans-serif'
      : '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row[0], 52, y + 17);
    ctx.fillText(row[1], 360, y + 17);
    ctx.fillText(row[2], 485, y + 17);
    ctx.fillText(row[3], 610, y + 17);
    y += 26;
  });

  if (mode === 'detailed') {
    y += 28;
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`2. Dữ liệu chi tiết ẩn danh (${entries.length} bản ghi)`, 40, y);
    y += 18;

    const maxRowsFirstPage = 16;
    entries.slice(0, maxRowsFirstPage).forEach((e, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
      ctx.fillRect(40, y, pageW - 80, 28);
      ctx.strokeStyle = '#E2E8F0';
      ctx.strokeRect(40, y, pageW - 80, 28);
      ctx.fillStyle = '#0F172A';
      ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      const waveShort = (waveMap.get(e.waveId) ?? getSourceLabel(e.sourceType)).slice(0, 20);
      const supportTag = e.needsPsychologySupport ? 'Cần TL' : 'Ổn định';
      ctx.fillText(e.participantCode, 48, y + 18);
      ctx.fillText(e.phase, 112, y + 18);
      ctx.fillText(waveShort, 210, y + 18);
      ctx.fillText(`PA:${e.optionsConsidered} · ${e.decisionMinutes}p`, 368, y + 18);
      ctx.fillText(
        `PV:${e.hesitationLevel} · TT:${e.confidenceLevel} · HL:${e.serviceSatisfaction ?? '-'}`,
        475,
        y + 18
      );
      ctx.fillStyle = e.needsPsychologySupport ? '#DC2626' : '#059669';
      ctx.fillText(supportTag, 665, y + 18);
      y += 28;
    });
  }

  ctx.fillStyle = '#64748B';
  ctx.font = '400 10px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Lưu ý bảo mật: Dữ liệu đã được ẩn danh hóa mã người tham gia, phục vụ nghiên cứu & hỗ trợ Tổ tâm lý học đường (không dùng để chẩn đoán tâm lý).',
    40,
    pageH - 30
  );

  const imgData = canvas.toDataURL('image/png');
  pdf.addImage(imgData, 'PNG', 0, 0, 595.28, 841.89);

  const stamp = new Date().toISOString().slice(0, 10);
  pdf.save(`SmartUniChoice_ToTamLy_${mode === 'aggregate' ? 'TongHop' : 'ChiTiet'}_${stamp}.pdf`);
}

export function exportStudentTestReport(
  format: 'xlsx' | 'csv' | 'pdf',
  entries: BehavioralSurveyEntry[],
  waves: SurveyWave[],
  meta: { studentLabel: string; purpose: string }
) {
  if (entries.length === 0) return;
  if (format === 'xlsx') {
    const wb = XLSX.utils.book_new();
    const waveMap = new Map(waves.map((w) => [w.id, w.title]));
    const rows = entries.map((e) => ({
      'Mã phiếu (Ẩn danh)': e.participantCode,
      'Nguồn ghi nhận': getSourceLabel(e.sourceType),
      'Đợt khảo sát': waveMap.get(e.waveId) ?? e.waveId,
      'Thời gian': new Date(e.submittedAt).toLocaleString('vi-VN'),
      'Khối lớp': e.grade,
      'Giai đoạn': e.phase,
      'Thời gian làm test (giây)': e.testDurationSeconds ?? '—',
      'Số phương án cân nhắc': e.optionsConsidered,
      'Số lần đổi lựa chọn': e.choiceChangesCount,
      'Mức độ phân vân (1-5)': e.hesitationLevel,
      'Mức độ tự tin (1-5)': e.confidenceLevel,
      'Hài lòng / hữu ích phục vụ (1-5)': e.serviceSatisfaction ?? '—',
      'Cần Tổ tâm lý hỗ trợ': e.needsPsychologySupport ? 'Cần hỗ trợ' : 'Không',
      'Nhóm ngành định hướng': (e.suggestedGroupNames ?? []).join('; '),
      'Ngành học đã chọn': (e.selectedMajorNames ?? []).join('; '),
      'Trường quan tâm': (e.selectedUniversityShorts ?? []).join('; '),
      'Khu vực & Học phí': [e.preferredRegion, e.financialCondition].filter(Boolean).join(' · '),
      'Điểm băn khoăn chính': e.topConfusionArea,
      'Ghi chú gửi Tổ tâm lý': e.selfAssessmentNote,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Phieu_Test_Tam_Ly');
    const stamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `SmartUniChoice_PhieuTest_ToTamLy_${stamp}.xlsx`);
    return;
  }

  if (format === 'csv') {
    exportSurveyToCsv('detailed', entries, waves);
    return;
  }

  exportSurveyToPdf('detailed', entries, waves, {
    exportedBy: meta.studentLabel,
    purpose: meta.purpose,
  });
}
