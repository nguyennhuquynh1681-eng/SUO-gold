import { UserWorkspaceData } from '../types';
import { MAJORS_CATALOG, UNIVERSITY_PROGRAMS } from '../data/mockDataset';
import { computeProfileCompleteness, getAverageGpa, getMethodCapForYear } from './methodMatching';

export interface AIStatus {
  geminiConfigured: boolean;
  model: string;
}

export async function fetchAIStatus(): Promise<AIStatus> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) return { geminiConfigured: false, model: 'gemini-4-hydrogen' };
    return (await res.json()) as AIStatus;
  } catch {
    return { geminiConfigured: false, model: 'gemini-4-hydrogen' };
  }
}

export function buildUserContextPayload(workspace: UserWorkspaceData) {
  const {
    profile,
    shortlistedProgramIds,
    shortlistedMajorIds,
    savedStrategies,
    wishes,
    scenarios,
  } = workspace;

  const avgGpa = getAverageGpa(profile);
  const completeness = computeProfileCompleteness(profile);

  const shortlistedPrograms = shortlistedProgramIds
    .map((id) => UNIVERSITY_PROGRAMS.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => `${p!.universityShort} - ${p!.majorName}`);

  const shortlistedMajorNames = shortlistedMajorIds
    .map((id) => MAJORS_CATALOG.find((m) => m.id === id)?.name)
    .filter(Boolean);

  return {
    studentName: profile.fullName || 'Học sinh',
    grade: profile.grade,
    graduationYear: profile.graduationYear,
    avgGpa,
    gpa10: profile.gpa10,
    gpa11: profile.gpa11,
    gpa12: profile.gpa12,
    estimatedExamScore: profile.estimatedExamScore,
    examScoreOrigin: profile.examScoreOrigin,
    dgnlSystem: profile.dgnlSystem,
    dgnlScore: profile.dgnlScore,
    dgtdScore: profile.dgtdScore,
    ieltsScore: profile.ieltsScore,
    satScore: profile.satScore,
    awards: profile.awards,
    strongSubjects: profile.strongSubjects,
    favoriteMajorGroups: profile.favoriteMajorGroups,
    preferredRegion: profile.preferredRegion,
    financialCondition: profile.financialCondition,
    missingProfileItems: completeness.missingItems.map((m) => m.label),
    shortlistedPrograms,
    shortlistedMajors: shortlistedMajorNames,
    savedStrategies: savedStrategies.slice(0, 3),
    scenariosCount: scenarios.length,
    wishes: wishes.map((w) => ({
      order: w.order,
      universityName: w.universityName,
      majorName: w.majorName,
      method: w.methodLabel,
      tier: w.tier,
      passionLevel: w.passionLevel,
      verificationStatus: w.verificationStatus,
    })),
  };
}

function generateLocalDemoChatReply(message: string, workspace: UserWorkspaceData): string {
  const q = message.toLowerCase();
  const { profile, savedStrategies, shortlistedProgramIds, wishes } = workspace;
  const avgGpa = getAverageGpa(profile);
  const completeness = computeProfileCompleteness(profile);
  const cap = getMethodCapForYear(profile.graduationYear);

  const missingList = completeness.missingItems.map((m) => m.label);
  const missingNotice =
    missingList.length > 0
      ? `\n\nDữ liệu hồ sơ còn thiếu: ${missingList.join(', ')}. Bạn có thể bổ sung trong mục Hồ sơ cá nhân để phân tích sát hơn.`
      : '';

  if (q.includes('điểm mạnh') || q.includes('lợi thế')) {
    const strengths: string[] = [];
    if (profile.strongSubjects.length > 0) {
      strengths.push(`môn thế mạnh (${profile.strongSubjects.join(', ')})`);
    }
    if (avgGpa !== null) {
      strengths.push(`GPA học bạ trung bình ${avgGpa}/10`);
    }
    if (profile.estimatedExamScore !== null) {
      strengths.push(
        `điểm THPT (${profile.examScoreOrigin === 'actual' ? 'thực tế' : 'dự kiến'}) ${profile.estimatedExamScore}/30`
      );
    }
    if ((profile.ieltsScore ?? 0) >= 5.5) {
      strengths.push(`chứng chỉ IELTS ${profile.ieltsScore} (mở rộng cơ hội Xét tuyển kết hợp)`);
    }
    if ((profile.dgnlScore ?? 0) > 0) {
      strengths.push(`điểm ĐGNL ${profile.dgnlScore}`);
    }
    if ((profile.dgtdScore ?? 0) > 0) {
      strengths.push(`điểm ĐGTD ${profile.dgtdScore}/100`);
    }

    if (strengths.length === 0) {
      return `Hiện tại hồ sơ của bạn chưa có dữ liệu điểm số, môn thế mạnh hoặc chứng chỉ ngoại ngữ nên AI Admission Advisor chưa thể xác định chính xác điểm mạnh xét tuyển.${missingNotice}`;
    }

    return `Dựa trên hồ sơ hiện có của ${profile.fullName || 'bạn'}, các lợi thế rõ nét nhất gồm: ${strengths.join('; ')}.\n\nNhờ những dữ liệu này, bạn nên ưu tiên các phương thức tận dụng trực tiếp thế mạnh sẵn có thay vì đăng ký dàn trải.${missingNotice}`;
  }

  if (q.includes('phương thức') || q.includes('ngành tôi thích')) {
    if (savedStrategies.length > 0) {
      const top = savedStrategies[0];
      const recText = top.recommendedMethods
        .map((r) => `${r.tier}: ${r.methodLabel}`)
        .join(' | ');
      return `Theo chiến lược bạn đã phân tích gần nhất cho ${top.universityName} – ngành ${top.majorName} (năm ${top.targetYear}): ${recText}.\n\nLưu ý Thông tư 95/2026/TT-BGDĐT giới hạn tối đa ${cap.programMax} phương thức/chương trình cho năm ${profile.graduationYear}, và bạn chỉ cần giữ 1–3 phương thức thực sự hiệu quả nhất.${missingNotice}`;
    }

    const firstShortlist = shortlistedProgramIds
      .map((id) => UNIVERSITY_PROGRAMS.find((p) => p.id === id))
      .find(Boolean);

    if (firstShortlist) {
      return `Bạn đang quan tâm ${firstShortlist.universityShort} – ngành ${firstShortlist.majorName} (có ${firstShortlist.methods.length} phương thức). Hãy mở mục Chiến lược xét tuyển → Smart Method Matching để hệ thống chấm 6 tiêu chí và lọc đúng 1–3 phương thức tối ưu nhất theo năm ${profile.graduationYear}.${missingNotice}`;
    }

    return `Bạn chưa chọn trường/ngành mục tiêu và chưa lưu chiến lược nào. Hãy vào Chiến lược xét tuyển → Tìm trường & Ngành để chọn ngành bạn thích, sau đó chạy Smart Method Matching để biết chính xác phương thức nào có lợi nhất.${missingNotice}`;
  }

  if (q.includes('chứng chỉ') || q.includes('kỳ thi riêng') || q.includes('thi thêm')) {
    const hasIelts = (profile.ieltsScore ?? 0) >= 6.0;
    const hasExtraExam = (profile.dgnlScore ?? 0) > 0 || (profile.dgtdScore ?? 0) > 0;

    if (hasIelts || hasExtraExam) {
      return `Bạn đã có sẵn lợi thế (${hasIelts ? `IELTS ${profile.ieltsScore}` : ''}${hasIelts && hasExtraExam ? ' và ' : ''}${hasExtraExam ? 'kết quả kỳ thi riêng' : ''}). Nguyên tắc của Smart UniChoice là KHÔNG chạy theo thêm chứng chỉ hay kỳ thi mới nếu phương thức hiện tại đã đủ cạnh tranh, để tiết kiệm thời gian ôn tập và chi phí.${missingNotice}`;
    }

    return `Không bắt buộc phải thi thêm chứng chỉ hay kỳ thi riêng nếu điểm thi THPT (${profile.estimatedExamScore ?? 'chưa nhập'}/30) hoặc GPA học bạ (${avgGpa ?? 'chưa nhập'}) đã đáp ứng tốt ngành mục tiêu. Chỉ nên cân nhắc thi thêm ĐGNL/ĐGTD hoặc IELTS khi bạn còn thời gian (nhất là lớp 11) và phương thức mới giúp tăng rõ rệt cơ hội so với năng lực hiện tại.${missingNotice}`;
  }

  if (q.includes('nguyện vọng') || q.includes('thứ tự')) {
    if (wishes.length === 0) {
      return `Danh sách nguyện vọng hiện đang trống. Nguyên tắc tối ưu theo quy chế xét tuyển là:\n1. Đặt ngành và trường bạn yêu thích nhất lên Nguyện vọng 1 (không đẩy trường an toàn lên đầu nếu không thực sự thích).\n2. Sắp xếp nhóm Phù hợp ở giữa và giữ ít nhất 1–2 nguyện vọng An toàn tương đối ở cuối.\n3. Kiểm tra trạng thái dữ liệu Chính thức trước khi chốt.${missingNotice}`;
    }
    const safeCount = wishes.filter((w) => w.tier === 'An toàn tương đối').length;
    return `Danh sách của bạn hiện có ${wishes.length} nguyện vọng (${safeCount} An toàn tương đối). Hãy giữ ngành bạn có mức yêu thích cao nhất ở đầu danh sách, đồng thời đảm bảo không thiếu nhóm An toàn tương đối để tránh rủi ro trượt toàn bộ. Bạn có thể kéo thả trực tiếp thứ tự trong Chiến lược xét tuyển → Tối ưu nguyện vọng.${missingNotice}`;
  }

  if (q.includes('điểm thi thử') || q.includes('chưa cao')) {
    return `Nếu điểm thi thử hiện tại (${profile.estimatedExamScore ?? 'chưa nhập'}/30) chưa như kỳ vọng, bạn nên làm ngay 3 bước:\n1. Mở Admission Simulation thử mức điểm tăng thực tế (+0.5 đến +1.0 điểm) xem bạn có chạm nhóm Phù hợp không.\n2. Kiểm tra trong Smart Method Matching xem bạn còn phương thức nào lợi thế hơn (như Học bạ GPA ${avgGpa ?? 'chưa nhập'} hoặc tổ hợp môn thế mạnh khác).\n3. Bổ sung 1–2 nguyện vọng thuộc nhóm Phù hợp hoặc An toàn tương đối trong cùng nhóm ngành yêu thích thay vì chỉ dồn vào ngành điểm chuẩn rất cao.${missingNotice}`;
  }

  return `[Chế độ Demo nội bộ] AI Admission Advisor đã đọc hồ sơ của ${profile.fullName || 'bạn'} (năm xét tuyển ${profile.graduationYear}, GPA ${avgGpa ?? 'chưa nhập'}, THPT ${profile.estimatedExamScore ?? 'chưa nhập'}/30, ${wishes.length} nguyện vọng).\n\nBạn có thể nhấn 1 trong 5 câu hỏi gợi ý bên trên hoặc hỏi cụ thể về một trường/ngành bạn đang cân nhắc.${missingNotice}`;
}

export async function sendChatMessage(
  message: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  workspace: UserWorkspaceData
): Promise<{ reply: string; mode: 'gemini' | 'demo'; notice?: string }> {
  const userContext = buildUserContextPayload(workspace);

  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, userContext }),
    });

    if (res.ok) {
      const data = (await res.json()) as { reply: string; mode: 'gemini' };
      return { reply: data.reply, mode: 'gemini' };
    }

    const errData = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    return {
      reply: generateLocalDemoChatReply(message, workspace),
      mode: 'demo',
      notice:
        errData.message ||
        'Đang dùng chế độ Demo cục bộ dựa trên hồ sơ của bạn vì máy chủ chưa bật Gemini API.',
    };
  } catch {
    return {
      reply: generateLocalDemoChatReply(message, workspace),
      mode: 'demo',
      notice: 'Đang dùng chế độ Demo cục bộ dựa trên hồ sơ của bạn.',
    };
  }
}
