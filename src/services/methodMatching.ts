import {
  EligibilityCategory,
  MethodCriteriaScores,
  MethodMatchEvaluation,
  PriorityTier,
  ProgramMethodSpec,
  StrategyAnalysisResult,
  StudentProfile,
  UniversityProgram,
} from '../types';

export function getMethodCapForYear(year: number): {
  institutionMax: number;
  programMax: number;
  note: string;
} {
  if (year >= 2028) {
    return {
      institutionMax: 5,
      programMax: 2,
      note: 'Áp dụng Thông tư 95/2026/TT-BGDĐT (từ năm 2028): tối đa 02 phương thức cho mỗi chương trình đào tạo; tối đa 05 phương thức toàn cơ sở đào tạo (không tính xét tuyển thẳng, cử tuyển).',
    };
  }
  if (year >= 2027) {
    return {
      institutionMax: 5,
      programMax: 3,
      note: 'Áp dụng Thông tư 95/2026/TT-BGDĐT (từ năm 2027): tối đa 03 phương thức cho mỗi chương trình đào tạo; tối đa 05 phương thức toàn cơ sở đào tạo (không tính xét tuyển thẳng, cử tuyển).',
    };
  }
  return {
    institutionMax: 5,
    programMax: 5,
    note: 'Áp dụng Thông tư 95/2026/TT-BGDĐT (năm 2026): tối đa 05 phương thức xét tuyển toàn cơ sở đào tạo (không tính xét tuyển thẳng, cử tuyển). Tuy nhiên, Smart UniChoice chỉ giữ tối đa 2–3 phương thức thực sự có lợi nhất để tránh dàn trải.',
  };
}

export function getAverageGpa(profile: StudentProfile): number | null {
  const vals = [profile.gpa10, profile.gpa11, profile.gpa12].filter(
    (v): v is number => typeof v === 'number' && !Number.isNaN(v) && v > 0
  );
  if (vals.length === 0) return null;
  return Number((vals.reduce((s, n) => s + n, 0) / vals.length).toFixed(2));
}

export function computeOfficialScore(
  spec: ProgramMethodSpec,
  inputs: {
    examScore: number | null;
    gpaAvg: number | null;
    dgnlScore: number | null;
    dgtdScore: number | null;
    ieltsScore: number | null;
    satScore: number | null;
    dgnlSystem?: 'HCM_1200' | 'HN_150';
  }
): { score: number | null; scaleMax: number; note: string } {
  if (!spec.hasOfficialFormula || spec.formulaType === 'none' || spec.formulaType === 'direct_award') {
    return {
      score: null,
      scaleMax: spec.scaleMax,
      note: 'Chưa có công thức quy đổi chính thức',
    };
  }

  switch (spec.formulaType) {
    case 'sum_3': {
      if (inputs.examScore === null || inputs.examScore <= 0) {
        return { score: null, scaleMax: 30, note: 'Chưa có điểm thi THPT để tính theo công thức.' };
      }
      return {
        score: Number(Math.min(30, inputs.examScore).toFixed(2)),
        scaleMax: 30,
        note: `Tổng điểm 3 môn THPT theo tổ hợp (${spec.subjectCombos.join('/')}).`,
      };
    }

    case 'gpa_x3': {
      if (inputs.gpaAvg === null || inputs.gpaAvg <= 0) {
        return { score: null, scaleMax: 30, note: 'Chưa có điểm học bạ GPA để tính.' };
      }
      return {
        score: Number(Math.min(30, inputs.gpaAvg * 3).toFixed(2)),
        scaleMax: 30,
        note: `Quy đổi từ GPA trung bình ${inputs.gpaAvg.toFixed(2)} × 3 trên thang 30.`,
      };
    }

    case 'dgnl_1200': {
      if (inputs.dgnlScore === null || inputs.dgnlScore <= 0) {
        return { score: null, scaleMax: 1200, note: 'Chưa có kết quả ĐGNL ĐHQG-HCM.' };
      }
      if (inputs.dgnlSystem === 'HN_150') {
        return {
          score: null,
          scaleMax: 1200,
          note: 'Chưa có công thức quy đổi chính thức giữa ĐGNL ĐHQG-HN (thang 150) và ĐHQG-HCM (thang 1200).',
        };
      }
      return {
        score: Math.round(Math.min(1200, inputs.dgnlScore)),
        scaleMax: 1200,
        note: 'Sử dụng trực tiếp điểm thi ĐGNL ĐHQG TP.HCM (thang 1200).',
      };
    }

    case 'dgnl_150': {
      if (inputs.dgnlScore === null || inputs.dgnlScore <= 0) {
        return { score: null, scaleMax: 150, note: 'Chưa có kết quả ĐGNL ĐHQG-HN (HSA).' };
      }
      if (inputs.dgnlSystem === 'HCM_1200') {
        return {
          score: null,
          scaleMax: 150,
          note: 'Chưa có công thức quy đổi chính thức giữa ĐGNL ĐHQG-HCM (thang 1200) và HSA (thang 150).',
        };
      }
      return {
        score: Number(Math.min(150, inputs.dgnlScore).toFixed(1)),
        scaleMax: 150,
        note: 'Sử dụng trực tiếp điểm bài thi HSA ĐHQGHN (thang 150).',
      };
    }

    case 'dgtd_100': {
      if (inputs.dgtdScore === null || inputs.dgtdScore <= 0) {
        return { score: null, scaleMax: 100, note: 'Chưa có kết quả ĐGTD (TSA).' };
      }
      return {
        score: Number(Math.min(100, inputs.dgtdScore).toFixed(2)),
        scaleMax: 100,
        note: 'Sử dụng trực tiếp điểm ĐGTD (TSA) thang 100 của ĐH Bách khoa Hà Nội.',
      };
    }

    case 'ielts_2_subjects': {
      const ielts = inputs.ieltsScore ?? 0;
      const minReq = spec.minIeltsRequired ?? 5.5;
      if (ielts < minReq) {
        return {
          score: null,
          scaleMax: 30,
          note:
            ielts > 0
              ? `IELTS ${ielts} chưa đạt điều kiện tối thiểu ${minReq} của phương thức này.`
              : `Chưa có chứng chỉ IELTS (yêu cầu ≥ ${minReq}).`,
        };
      }
      if (inputs.examScore === null || inputs.examScore <= 0) {
        return {
          score: null,
          scaleMax: 30,
          note: 'Đạt ngưỡng IELTS, cần thêm điểm 2 môn thi THPT để tính tổng điểm xét.',
        };
      }
      const ieltsPoint = ielts >= 7.0 ? 10.0 : ielts >= 6.5 ? 9.5 : ielts >= 6.0 ? 9.0 : 8.5;
      const twoSubjects = Number(((inputs.examScore / 3) * 2).toFixed(2));
      return {
        score: Number(Math.min(30, twoSubjects + ieltsPoint).toFixed(2)),
        scaleMax: 30,
        note: `Quy đổi IELTS ${ielts} (${ieltsPoint}) + ước lượng 2 môn THPT (${twoSubjects}).`,
      };
    }

    case 'sat_1600': {
      if (inputs.satScore === null || inputs.satScore <= 0) {
        return { score: null, scaleMax: 1600, note: 'Chưa có chứng chỉ SAT.' };
      }
      return {
        score: Math.round(Math.min(1600, inputs.satScore)),
        scaleMax: 1600,
        note: 'Sử dụng điểm SAT trên thang 1600 theo ngưỡng xét riêng.',
      };
    }

    default:
      return {
        score: null,
        scaleMax: spec.scaleMax,
        note: 'Chưa có công thức quy đổi chính thức',
      };
  }
}

function checkEligibility(
  spec: ProgramMethodSpec,
  profile: StudentProfile,
  avgGpa: number | null
): {
  eligibility: EligibilityCategory;
  metConditions: string[];
  missingConditions: string[];
  hardDisqualifiedReason?: string;
} {
  const metConditions: string[] = [];
  const missingConditions: string[] = [];

  const hasAcademicAward = profile.awards.some((a) => a !== 'Chưa có giải thưởng học thuật');

  if (spec.requiresAward && !hasAcademicAward && (!spec.minSatRequired || (profile.satScore ?? 0) < spec.minSatRequired)) {
    return {
      eligibility: 'Chưa đủ điều kiện',
      metConditions: [],
      missingConditions: ['Cần giải HSG cấp Tỉnh/Quốc gia hoặc chứng chỉ tài năng theo đề án'],
      hardDisqualifiedReason: 'Hồ sơ chưa ghi nhận giải HSG hoặc thành tích đặc biệt theo yêu cầu bắt buộc.',
    };
  }

  if (spec.minGpaRequired !== undefined) {
    if (avgGpa === null) {
      missingConditions.push(`Cần bổ sung GPA để đối chiếu ngưỡng tối thiểu ${spec.minGpaRequired}`);
    } else if (avgGpa < spec.minGpaRequired - 0.1) {
      return {
        eligibility: 'Chưa đủ điều kiện',
        metConditions,
        missingConditions: [`GPA hiện tại (${avgGpa}) thấp hơn ngưỡng yêu cầu (${spec.minGpaRequired})`],
        hardDisqualifiedReason: `GPA trung bình (${avgGpa}) chưa đạt điều kiện sàn ${spec.minGpaRequired}.`,
      };
    } else {
      metConditions.push(`GPA đạt ${avgGpa} ≥ ngưỡng ${spec.minGpaRequired}`);
    }
  }

  if (spec.minIeltsRequired !== undefined) {
    const ielts = profile.ieltsScore;
    if (ielts === null || ielts === 0) {
      missingConditions.push(`Chưa có IELTS ≥ ${spec.minIeltsRequired}`);
      if (profile.grade === 'Lớp 12' && profile.graduationYear <= 2026) {
        return {
          eligibility: 'Cần bổ sung điều kiện',
          metConditions,
          missingConditions,
        };
      }
      return {
        eligibility: 'Cần bổ sung điều kiện',
        metConditions,
        missingConditions,
      };
    }
    if (ielts < spec.minIeltsRequired) {
      return {
        eligibility: 'Chưa đủ điều kiện',
        metConditions,
        missingConditions: [`IELTS ${ielts} < ngưỡng tối thiểu ${spec.minIeltsRequired}`],
        hardDisqualifiedReason: `Điểm IELTS (${ielts}) chưa đạt mức tối thiểu ${spec.minIeltsRequired}.`,
      };
    }
    metConditions.push(`Chứng chỉ IELTS ${ielts} đạt yêu cầu ≥ ${spec.minIeltsRequired}`);
  }

  if (spec.minSatRequired !== undefined) {
    const sat = profile.satScore;
    if (sat === null || sat === 0) {
      return {
        eligibility: 'Chưa đủ điều kiện',
        metConditions,
        missingConditions: [`Chưa có chứng chỉ SAT ≥ ${spec.minSatRequired}`],
        hardDisqualifiedReason: `Chưa có chứng chỉ SAT đạt từ ${spec.minSatRequired}/1600.`,
      };
    }
    if (sat < spec.minSatRequired) {
      return {
        eligibility: 'Chưa đủ điều kiện',
        metConditions,
        missingConditions: [`SAT ${sat} < ${spec.minSatRequired}`],
        hardDisqualifiedReason: `Điểm SAT (${sat}) thấp hơn mức tối thiểu ${spec.minSatRequired}.`,
      };
    }
    metConditions.push(`SAT ${sat} đạt yêu cầu ≥ ${spec.minSatRequired}`);
  }

  // Method-specific score availability
  if (spec.methodCode === 'THPT') {
    if (profile.estimatedExamScore === null || profile.estimatedExamScore <= 0) {
      return {
        eligibility: 'Chưa đủ dữ liệu để xác định',
        metConditions,
        missingConditions: ['Cần nhập điểm thi thử hoặc điểm THPT dự kiến (thang 30)'],
      };
    }
    metConditions.push(
      `Đã có điểm THPT (${profile.examScoreOrigin === 'actual' ? 'thực tế' : 'dự kiến'}): ${profile.estimatedExamScore}/30`
    );
  } else if (spec.methodCode === 'HOC_BA') {
    if (avgGpa === null) {
      return {
        eligibility: 'Chưa đủ dữ liệu để xác định',
        metConditions,
        missingConditions: ['Cần nhập GPA lớp 10, 11 hoặc 12'],
      };
    }
    metConditions.push(`Đã có dữ liệu học bạ THPT (GPA TB ${avgGpa})`);
  } else if (spec.methodCode === 'DGNL') {
    if (profile.dgnlScore === null || profile.dgnlScore <= 0) {
      return {
        eligibility: 'Cần bổ sung điều kiện',
        metConditions,
        missingConditions: ['Chưa có kết quả thi ĐGNL (chỉ nên thi nếu thực sự tạo lợi thế rõ rệt)'],
      };
    }
    metConditions.push(`Đã có điểm ĐGNL: ${profile.dgnlScore}`);
  } else if (spec.methodCode === 'DGTD') {
    if (profile.dgtdScore === null || profile.dgtdScore <= 0) {
      return {
        eligibility: 'Cần bổ sung điều kiện',
        metConditions,
        missingConditions: ['Chưa có điểm ĐGTD (TSA)'],
      };
    }
    metConditions.push(`Đã có điểm ĐGTD (TSA): ${profile.dgtdScore}/100`);
  }

  if (spec.requiredStrongSubjects && spec.requiredStrongSubjects.length > 0) {
    const matched = spec.requiredStrongSubjects.filter((s) => profile.strongSubjects.includes(s));
    if (matched.length > 0) {
      metConditions.push(`Trùng môn thế mạnh: ${matched.join(', ')}`);
    }
  }

  if (missingConditions.length > 0) {
    return { eligibility: 'Cần bổ sung điều kiện', metConditions, missingConditions };
  }

  return { eligibility: 'Đủ điều kiện', metConditions, missingConditions };
}

function evaluate6Criteria(
  spec: ProgramMethodSpec,
  profile: StudentProfile,
  eligibility: EligibilityCategory,
  convertedScore: number | null,
  avgGpa: number | null
): MethodCriteriaScores {
  // 1. Mức độ phù hợp với năng lực hiện tại (0-100)
  let currentAbilityFit = 52;
  if (convertedScore !== null && spec.referenceCutoff !== null) {
    const normalizedGap = ((convertedScore - spec.referenceCutoff) / spec.scaleMax) * 30;
    currentAbilityFit = Math.max(20, Math.min(98, Math.round(74 + normalizedGap * 14)));
  } else if (spec.methodCode === 'XET_TUYEN_THANG' && eligibility === 'Đủ điều kiện') {
    currentAbilityFit = 95;
  } else if (eligibility === 'Chưa đủ dữ liệu để xác định') {
    currentAbilityFit = 45;
  } else if (eligibility === 'Cần bổ sung điều kiện') {
    currentAbilityFit = 48;
  }

  // 2. Khả năng tận dụng điểm mạnh của học sinh (0-100)
  let strengthLeverage = 55;
  const matchedStrong = (spec.requiredStrongSubjects ?? []).filter((s) =>
    profile.strongSubjects.includes(s)
  ).length;
  strengthLeverage += matchedStrong * 14;
  const matchedCombos = (profile.preferredCombos ?? []).filter((c) =>
    spec.subjectCombos.some((sc) => sc.toUpperCase().includes(c.toUpperCase()))
  );
  if (matchedCombos.length > 0) {
    strengthLeverage += 10;
  }
  if (spec.methodCode === 'KET_HOP' && (profile.ieltsScore ?? 0) >= (spec.minIeltsRequired ?? 5.5)) {
    strengthLeverage += 20;
  }
  if (spec.methodCode === 'HOC_BA' && avgGpa !== null && avgGpa >= 8.5) {
    strengthLeverage += 16;
  }
  strengthLeverage = Math.min(98, strengthLeverage);

  // 3. Mức độ cạnh tranh của ngành/phương thức (0-100, higher = easier/less cutthroat)
  let competitionBalance = 65;
  if (spec.competitivenessLevel === 'Rất cao') competitionBalance = 46;
  else if (spec.competitivenessLevel === 'Cao') competitionBalance = 62;
  else if (spec.competitivenessLevel === 'Trung bình') competitionBalance = 78;
  else competitionBalance = 86;

  // 4. Chi phí và thời gian cần chuẩn bị (0-100, higher = lower extra burden)
  // Core rule: Do NOT push students into extra exams/certs when cost/time isn't justified!
  let costTimeEfficiency = 88;
  if (spec.methodCode === 'THPT' || spec.methodCode === 'HOC_BA') {
    costTimeEfficiency = 94; // Uses standard school/national path directly
  } else if (spec.methodCode === 'KET_HOP') {
    costTimeEfficiency = (profile.ieltsScore ?? 0) >= (spec.minIeltsRequired ?? 5.5) ? 92 : 34;
  } else if (spec.methodCode === 'DGNL') {
    costTimeEfficiency = (profile.dgnlScore ?? 0) > 0 ? 84 : profile.grade === 'Lớp 11' ? 68 : 42;
  } else if (spec.methodCode === 'DGTD') {
    costTimeEfficiency = (profile.dgtdScore ?? 0) > 0 ? 84 : profile.grade === 'Lớp 11' ? 66 : 40;
  } else if (spec.methodCode === 'CHUNG_CHI_QT') {
    costTimeEfficiency = (profile.satScore ?? 0) >= (spec.minSatRequired ?? 1200) ? 90 : 25;
  }

  // 5. Khả năng đáp ứng điều kiện xét tuyển (0-100)
  const eligibilityReadiness =
    eligibility === 'Đủ điều kiện'
      ? 95
      : eligibility === 'Cần bổ sung điều kiện'
        ? 52
        : eligibility === 'Chưa đủ dữ liệu để xác định'
          ? 45
          : 15;

  // 6. Khả năng tạo thêm cơ hội xét tuyển (0-100)
  let opportunityExpansion = 68;
  if (spec.methodCode === 'KET_HOP' && (profile.ieltsScore ?? 0) >= 6.0) opportunityExpansion = 92;
  else if (spec.methodCode === 'DGNL' || spec.methodCode === 'DGTD') opportunityExpansion = 82;
  else if (spec.methodCode === 'HOC_BA') opportunityExpansion = 78;
  else if (spec.methodCode === 'THPT') opportunityExpansion = 85;
  if (
    (profile.preferredMethodCodes ?? []).includes(spec.methodCode) &&
    eligibility !== 'Chưa đủ điều kiện'
  ) {
    opportunityExpansion = Math.min(98, opportunityExpansion + 10);
  }

  // Weighted balance — note: costTimeEfficiency + currentAbilityFit + eligibilityReadiness dominate,
  // ensuring we never pick a method purely because converted score number looks larger!
  const weightedTotal = Math.round(
    currentAbilityFit * 0.28 +
      strengthLeverage * 0.18 +
      competitionBalance * 0.12 +
      costTimeEfficiency * 0.18 +
      eligibilityReadiness * 0.16 +
      opportunityExpansion * 0.08
  );

  return {
    currentAbilityFit,
    strengthLeverage,
    competitionBalance,
    costTimeEfficiency,
    eligibilityReadiness,
    opportunityExpansion,
    weightedTotal,
  };
}

export function analyzeMethodMatching(
  program: UniversityProgram,
  profile: StudentProfile,
  targetYear: number
): StrategyAnalysisResult {
  const cap = getMethodCapForYear(targetYear);
  const avgGpa = getAverageGpa(profile);

  const rawEvaluations: MethodMatchEvaluation[] = program.methods.map((spec) => {
    const eligCheck = checkEligibility(spec, profile, avgGpa);
    const converted = computeOfficialScore(spec, {
      examScore: profile.estimatedExamScore,
      gpaAvg: avgGpa,
      dgnlScore: profile.dgnlScore,
      dgtdScore: profile.dgtdScore,
      ieltsScore: profile.ieltsScore,
      satScore: profile.satScore,
      dgnlSystem: profile.dgnlSystem,
    });

    const criteria = evaluate6Criteria(
      spec,
      profile,
      eligCheck.eligibility,
      converted.score,
      avgGpa
    );

    const cutoffGap =
      converted.score !== null && spec.referenceCutoff !== null
        ? Number((converted.score - spec.referenceCutoff).toFixed(2))
        : null;

    const studentAdvantages: string[] = [];
    if (cutoffGap !== null && cutoffGap >= 0) {
      studentAdvantages.push(
        `Điểm ước lượng (${converted.score}) đang cao hơn hoặc tiệm cận điểm chuẩn tham khảo (${spec.referenceCutoff}).`
      );
    }
    if (spec.methodCode === 'KET_HOP' && (profile.ieltsScore ?? 0) >= (spec.minIeltsRequired ?? 5.5)) {
      studentAdvantages.push(`Tận dụng sẵn IELTS ${profile.ieltsScore} mà không phải luyện thêm chứng chỉ mới.`);
    }
    if (spec.methodCode === 'THPT') {
      studentAdvantages.push('Không phát sinh thêm lệ phí thi riêng hay thời gian ôn đề mới.');
    }
    if (spec.methodCode === 'HOC_BA' && avgGpa !== null && avgGpa >= 8.2) {
      studentAdvantages.push(`Kết quả học tập ổn định (GPA ${avgGpa}) giúp phân tán rủi ro kỳ thi THPT.`);
    }
    const matchedSubjects = (spec.requiredStrongSubjects ?? []).filter((s) =>
      profile.strongSubjects.includes(s)
    );
    if (matchedSubjects.length > 0) {
      studentAdvantages.push(`Phát huy trực tiếp các môn thế mạnh của bạn: ${matchedSubjects.join(', ')}.`);
    }
    const matchedUserCombos = (profile.preferredCombos ?? []).filter((c) =>
      spec.subjectCombos.some((sc) => sc.toUpperCase().includes(c.toUpperCase()))
    );
    if (matchedUserCombos.length > 0) {
      studentAdvantages.push(
        `Khớp tổ hợp xét tuyển bạn đã chọn trong trắc nghiệm: ${matchedUserCombos.join(', ')}.`
      );
    }
    if ((profile.preferredMethodCodes ?? []).includes(spec.methodCode)) {
      studentAdvantages.push('Thuộc nhóm phương thức bạn ưu tiên lựa chọn khi định hướng.');
    }
    if (studentAdvantages.length === 0) {
      studentAdvantages.push('Giữ thêm một kênh xét tuyển song song nếu bạn bổ sung đủ dữ liệu.');
    }

    const nextPreparations: string[] = [];
    if (eligCheck.missingConditions.length > 0) {
      nextPreparations.push(...eligCheck.missingConditions);
    }
    if (cutoffGap !== null && cutoffGap < 0) {
      nextPreparations.push(
        `Cần cải thiện thêm khoảng ${Math.abs(cutoffGap)} điểm (trên thang ${spec.scaleMax}) để tiệm cận mốc tham khảo.`
      );
    }
    nextPreparations.push(`Đối chiếu lại đề án chính thức năm ${targetYear} tại ${program.universityShort}.`);

    const risks: string[] = [];
    if (spec.verificationStatus !== 'Chính thức') {
      risks.push(`Dữ liệu hiện đang ở trạng thái "${spec.verificationStatus}", cần kiểm chứng lại đề án năm ${targetYear}.`);
    }
    if (spec.competitivenessLevel === 'Rất cao') {
      risks.push('Mức độ cạnh tranh của ngành rất cao; không nên chỉ đặt duy nhất phương án này trong danh sách nguyện vọng.');
    }
    if (profile.examScoreOrigin === 'estimated' && spec.methodCode === 'THPT') {
      risks.push('Điểm THPT hiện là điểm dự kiến nên có thể biến động ±0.5–1.0 điểm khi thi thật.');
    }
    if (risks.length === 0) {
      risks.push('Theo dõi mốc thời gian nộp hồ sơ trực tuyến trên cổng tuyển sinh.');
    }

    const whySelected =
      eligCheck.eligibility === 'Chưa đủ điều kiện'
        ? eligCheck.hardDisqualifiedReason || 'Không đáp ứng điều kiện bắt buộc của phương thức.'
        : criteria.costTimeEfficiency >= 85 && eligCheck.eligibility === 'Đủ điều kiện'
          ? `Đáp ứng đầy đủ điều kiện ngay lúc này (${criteria.eligibilityReadiness}/100) với hiệu quả thời gian & chi phí cao (${criteria.costTimeEfficiency}/100).`
          : `Có cơ sở tận dụng thế mạnh (${criteria.strengthLeverage}/100) nhưng cần cân nhắc công sức bổ sung điều kiện còn thiếu.`;

    return {
      methodSpec: spec,
      eligibility: eligCheck.eligibility,
      convertedScore: converted.score,
      convertedNote: converted.note,
      cutoffGap,
      criteria,
      assignedTier: null,
      excludedReason: eligCheck.hardDisqualifiedReason,
      explanation: {
        whySelected,
        studentAdvantages,
        metConditions: eligCheck.metConditions,
        missingConditions: eligCheck.missingConditions,
        nextPreparations,
        risks,
      },
    };
  });

  // Separate Exempt Direct Admission
  const directAdmission =
    rawEvaluations.find(
      (e) => e.methodSpec.exemptFromCap && e.eligibility === 'Đủ điều kiện'
    ) ?? null;

  // Regular capped methods (exclude ineligible + exclude direct admission)
  const candidates = rawEvaluations
    .filter((e) => !e.methodSpec.exemptFromCap && e.eligibility !== 'Chưa đủ điều kiện')
    .sort((a, b) => b.criteria.weightedTotal - a.criteria.weightedTotal);

  const disqualified = rawEvaluations.filter(
    (e) => e !== directAdmission && e.eligibility === 'Chưa đủ điều kiện'
  );

  // Smart Method Selection:
  // 1) Never pad to fill cap if extra methods require extra exams/cost with low net benefit
  // 2) Respect cap.programMax (5 in 2026, 3 in 2027, 2 in 2028)
  const practicalLimit = Math.min(cap.programMax, 3);
  const recommended: MethodMatchEvaluation[] = [];
  const omittedForEfficiency: MethodMatchEvaluation[] = [];

  for (const cand of candidates) {
    // Do not recommend pursuing an unattempted extra exam/cert if we already have >=1 strong Đủ điều kiện method
    // and this extra method has low cost-time efficiency (< 50)
    const hasStrongPrimary = recommended.some(
      (r) => r.eligibility === 'Đủ điều kiện' && r.criteria.weightedTotal >= 68
    );
    if (
      hasStrongPrimary &&
      cand.eligibility === 'Cần bổ sung điều kiện' &&
      cand.criteria.costTimeEfficiency < 50
    ) {
      omittedForEfficiency.push({
        ...cand,
        excludedReason:
          'Không khuyến nghị tốn thêm chi phí/thời gian thi chứng chỉ hay kỳ thi mới khi phương thức hiện có đã phù hợp hơn.',
      });
      continue;
    }

    if (recommended.length < practicalLimit) {
      const tier: PriorityTier =
        recommended.length === 0
          ? 'ƯU TIÊN 1'
          : recommended.length === 1
            ? 'ƯU TIÊN 2'
            : 'ƯU TIÊN 3';
      recommended.push({
        ...cand,
        assignedTier: tier,
      });
    } else {
      omittedForEfficiency.push({
        ...cand,
        excludedReason: `Vượt ngưỡng tối ưu (${practicalLimit} phương thức khuyến nghị theo quy định năm ${targetYear}).`,
      });
    }
  }

  const summaryHeadline =
    recommended.length === 0
      ? 'Chưa đủ dữ liệu hoặc chưa đạt điều kiện phương thức nào — hãy cập nhật thêm hồ sơ.'
      : recommended.length === 1
        ? `Nên tập trung gọn vào 1 phương thức chủ lực: ${recommended[0].methodSpec.methodLabel}.`
        : `Đề xuất ${recommended.length} phương thức tối ưu (trong giới hạn tối đa ${cap.programMax} của năm ${targetYear}).`;

  return {
    program,
    targetYear,
    institutionMaxMethods: cap.institutionMax,
    programMaxMethods: cap.programMax,
    regulationNote: cap.note,
    recommended,
    directAdmission,
    excludedOrUnfit: [...disqualified, ...omittedForEfficiency],
    summaryHeadline,
  };
}

export function computeProfileCompleteness(profile: StudentProfile): {
  percent: number;
  completedCount: number;
  totalCount: number;
  missingItems: { label: string; stepIndex: number }[];
} {
  const checks: { label: string; done: boolean; stepIndex: number }[] = [
    { label: 'Họ tên & Khối lớp', done: Boolean(profile.fullName.trim() && profile.grade.trim()), stepIndex: 0 },
    { label: 'Điểm học bạ GPA (10–12)', done: getAverageGpa(profile) !== null, stepIndex: 1 },
    { label: 'Môn học thế mạnh', done: profile.strongSubjects.length > 0, stepIndex: 1 },
    { label: 'Điểm THPT thử / dự kiến', done: (profile.estimatedExamScore ?? 0) > 0, stepIndex: 1 },
    { label: 'Chứng chỉ ngoại ngữ / thành tích', done: (profile.ieltsScore ?? 0) > 0 || profile.awards.length > 0 || Boolean(profile.otherLanguageCert), stepIndex: 2 },
    { label: 'Nhóm ngành & Trường quan tâm', done: profile.favoriteMajorGroups.length > 0 || profile.interestedUniversityIds.length > 0, stepIndex: 3 },
  ];

  const completedCount = checks.filter((c) => c.done).length;
  const percent = Math.round((completedCount / checks.length) * 100);
  const missingItems = checks
    .filter((c) => !c.done)
    .map((c) => ({ label: c.label, stepIndex: c.stepIndex }));

  return { percent, completedCount, totalCount: checks.length, missingItems };
}
