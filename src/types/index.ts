export type NavSection =
  | 'home'
  | 'profile'
  | 'strategy'
  | 'counseling'
  | 'survey-admin';

export type UserRole = 'student' | 'teacher' | 'admin';

export type VerificationStatus = 'Chính thức' | 'Tham khảo' | 'DEMO';

export type ProductTourStatus = 'unseen' | 'in_progress' | 'completed' | 'skipped';

export type ScoreOrigin = 'actual' | 'estimated';

export type AdmissionMethodCode =
  | 'THPT'
  | 'HOC_BA'
  | 'DGNL'
  | 'DGTD'
  | 'KET_HOP'
  | 'CHUNG_CHI_QT'
  | 'XET_TUYEN_THANG'
  | 'KHAC';

export type EligibilityCategory =
  | 'Đủ điều kiện'
  | 'Cần bổ sung điều kiện'
  | 'Chưa đủ điều kiện'
  | 'Chưa đủ dữ liệu để xác định';

export type PriorityTier = 'ƯU TIÊN 1' | 'ƯU TIÊN 2' | 'ƯU TIÊN 3';

export interface NotificationPrefs {
  admissionDeadlines: boolean;
  regulationUpdates: boolean;
  profileReminders: boolean;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: UserRole;
  avatarColor?: string;
  avatarUrl?: string;
  notificationPrefs?: NotificationPrefs;
  createdAt: string;
  isDemoPreset?: boolean;
}

export interface SurveyAnswers {
  favoriteActivities: string[];
  learningStyle: string;
  coreStrength: string;
  preferredIntlCerts?: string[];
  customIntlCertText?: string;
  workEnvironment: string;
  priorityFactor: string;
  preferredCombos?: string[];
  customComboText?: string;
  preferredMethods?: AdmissionMethodCode[];
}

export interface SurveyResult {
  completedAt: string;
  answers: SurveyAnswers;
  suggestedGroups: {
    groupName: string;
    reason: string;
    skillsToDevelop: string[];
    recommendedMajorIds: string[];
  }[];
}

export interface QuizFocusSummary {
  completedAt: string;
  focusProgramId: string;
  preferredCombos: string[];
  preferredMethods: AdmissionMethodCode[];
  suggestedGroups: string[];
  customSchoolAdded?: string;
}

export interface StudentProfile {
  // 1. Personal Info
  fullName: string;
  grade: 'Lớp 11' | 'Lớp 12' | string;
  graduationYear: 2026 | 2027 | 2028;
  livingAreaPriority: 'KV1' | 'KV2-NT' | 'KV2' | 'KV3';
  livingProvince: string;
  preferredRegion: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam' | 'Toàn quốc';

  // 2. Academic Capacity (distinguishing actual vs estimated & optional nulls)
  gpa10: number | null;
  gpa11: number | null;
  gpa12: number | null;
  subjectGrades: Record<string, number | null>;
  strongSubjects: string[];
  estimatedExamScore: number | null; // thang 30
  examScoreOrigin: ScoreOrigin;
  dgnlSystem: 'HCM_1200' | 'HN_150';
  dgnlScore: number | null;
  dgnlOrigin: ScoreOrigin;
  dgtdScore: number | null; // TSA thang 100
  dgtdOrigin: ScoreOrigin;

  // 3. Certificates & Achievements
  ieltsScore: number | null;
  ieltsOrigin: ScoreOrigin;
  otherLanguageCert: string;
  internationalCerts: string[];
  satScore: number | null;
  awards: string[];

  // 4. Interests & Personal Conditions
  favoriteMajorGroups: string[];
  interestedUniversityIds: string[];
  preferredCombos?: string[];
  preferredMethodCodes?: AdmissionMethodCode[];
  interests: string[];
  skills: string[];
  careerDirection: string;
  financialCondition:
    | '< 30 triệu/năm'
    | '30–50 triệu/năm'
    | '50–80 triệu/năm'
    | '> 80 triệu/năm';
  personalConditionsNote: string;

  surveyResult: SurveyResult | null;
  updatedAt: string;
}

export interface CareerNode {
  id: string;
  title: string;
  stage: 'Ngành học' | 'Hướng đi cốt lõi' | 'Vị trí chuyên sâu';
  parentId: string | null;
  summary: string;
  dailyTasks: string[];
  requiredSkills: string[];
  workEnvironment: string;
}

export interface MajorProgram {
  id: string;
  name: string;
  group:
    | 'Công nghệ & Kỹ thuật'
    | 'Kinh tế & Quản trị'
    | 'Ngôn ngữ & Truyền thông'
    | 'Khoa học Xã hội & Sức khỏe';
  subjectCombos: string[];
  relatedSubjects: string[];
  regions: ('Miền Bắc' | 'Miền Trung' | 'Miền Nam')[];
  studyCondition:
    | '< 30 triệu/năm'
    | '30–50 triệu/năm'
    | '50–80 triệu/năm'
    | '> 80 triệu/năm';
  intro: string;
  typicalSubjects: string[];
  requiredSkills: string[];
  postGradJobs: string[];
  workFields: string[];
  careerOutlook: string;
  careerPathway: CareerNode[];
}

export type FormulaType =
  | 'sum_3'
  | 'gpa_x3'
  | 'dgnl_1200'
  | 'dgnl_150'
  | 'dgtd_100'
  | 'ielts_2_subjects'
  | 'sat_1600'
  | 'direct_award'
  | 'none';

export interface ProgramMethodSpec {
  id: string;
  methodCode: AdmissionMethodCode;
  methodLabel: string;
  exemptFromCap?: boolean; // Xét tuyển thẳng / Cử tuyển
  scaleMax: number;
  hasOfficialFormula: boolean;
  formulaType: FormulaType;
  conversionFormulaText: string;
  conditions: string[];
  subjectCombos: string[];
  minGpaRequired?: number;
  minIeltsRequired?: number;
  minSatRequired?: number;
  requiresAward?: boolean;
  requiredStrongSubjects?: string[];
  historicalCutoffs: {
    year: number;
    cutoff: number;
    status: VerificationStatus;
  }[];
  referenceCutoff: number | null;
  competitivenessLevel: 'Rất cao' | 'Cao' | 'Trung bình' | 'Ổn định';
  verificationStatus: VerificationStatus;
  sourceName: string;
  sourceUrl: string;
  lastUpdated: string;
}

export interface UniversityProgram {
  id: string; // e.g. 'hust::it-cs'
  universityId: string;
  universityName: string;
  universityShort: string;
  location: string;
  region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam';
  majorId: string;
  majorName: string;
  majorGroup: MajorProgram['group'];
  tuitionRangeText: string;
  tuitionMillionAvg: number;
  admissionYear: number;
  admissionSchemeUrl: string;
  sourceName: string;
  lastUpdated: string;
  verificationStatus: VerificationStatus;
  isUserAdded?: boolean;
  methods: ProgramMethodSpec[];
}

export interface MethodCriteriaScores {
  currentAbilityFit: number; // 1. Mức độ phù hợp năng lực hiện tại
  strengthLeverage: number; // 2. Khả năng tận dụng điểm mạnh
  competitionBalance: number; // 3. Mức độ cạnh tranh của ngành
  costTimeEfficiency: number; // 4. Chi phí và thời gian chuẩn bị
  eligibilityReadiness: number; // 5. Khả năng đáp ứng điều kiện xét tuyển
  opportunityExpansion: number; // 6. Khả năng tạo thêm cơ hội xét tuyển
  weightedTotal: number;
}

export interface MethodMatchEvaluation {
  methodSpec: ProgramMethodSpec;
  eligibility: EligibilityCategory;
  convertedScore: number | null;
  convertedNote: string;
  cutoffGap: number | null;
  criteria: MethodCriteriaScores;
  assignedTier: PriorityTier | null;
  excludedReason?: string;
  explanation: {
    whySelected: string;
    studentAdvantages: string[];
    metConditions: string[];
    missingConditions: string[];
    nextPreparations: string[];
    risks: string[];
  };
}

export interface StrategyAnalysisResult {
  program: UniversityProgram;
  targetYear: number;
  institutionMaxMethods: number; // 5 (Circular 95/2026)
  programMaxMethods: number; // 5 (2026), 3 (2027+), 2 (2028+)
  regulationNote: string;
  recommended: MethodMatchEvaluation[]; // 1..programMaxMethods sorted by priority
  directAdmission: MethodMatchEvaluation | null; // exempt from cap
  excludedOrUnfit: MethodMatchEvaluation[];
  summaryHeadline: string;
}

export interface SavedStrategyRecord {
  id: string;
  programId: string;
  universityName: string;
  majorName: string;
  targetYear: number;
  recommendedMethods: {
    tier: PriorityTier;
    methodLabel: string;
    methodCode: AdmissionMethodCode;
    whySelected: string;
  }[];
  savedAt: string;
}

export interface AdmissionScenario {
  id: string;
  name: string;
  createdAt: string;
  programId: string;
  universityName: string;
  majorName: string;
  examScore: number;
  gpaAverage: number;
  dgnlScore: number;
  dgtdScore: number;
  ieltsScore: number;
  selectedMethodCode: AdmissionMethodCode;
  isHypothetical: boolean;
  notes: string;
}

export interface WishItem {
  id: string;
  order: number;
  programId: string;
  methodId: string;
  majorId: string;
  majorName: string;
  universityName: string;
  region: UniversityProgram['region'];
  tuitionMillionAvg: number;
  methodCode: AdmissionMethodCode;
  methodLabel: string;
  passionLevel: 1 | 2 | 3 | 4 | 5;
  tier: 'Mơ ước' | 'Phù hợp' | 'An toàn tương đối';
  verificationStatus: VerificationStatus;
  note: string;
  addedAt: string;
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  majorName: string;
  universityName: string;
  methodLabel: string;
  status: 'Đang cân nhắc' | 'Ưu tiên' | 'Đã loại bỏ' | 'Ghi chú hệ thống';
  reasonChosen: string;
  reasonEliminated: string;
  changeFactor: string;
  hesitationLevel: 1 | 2 | 3 | 4 | 5;
  confidenceLevel: 1 | 2 | 3 | 4 | 5;
}

export interface OverloadSnapshot {
  date: string;
  optionsCount: number;
  decisionMinutes: number;
  changeCount: number;
  hesitation: number;
  confidence: number;
}

export interface BehavioralSurveyEntry {
  id: string;
  waveId: string;
  participantCode: string; // Anonymized code e.g. HS-104
  grade: string;
  phase: 'Trước sử dụng' | 'Sau sử dụng';
  submittedAt: string;
  consentGranted: boolean;
  optionsConsidered: number;
  decisionMinutes: number;
  choiceChangesCount: number;
  hesitationLevel: 1 | 2 | 3 | 4 | 5;
  confidenceLevel: 1 | 2 | 3 | 4 | 5;
  topConfusionArea: string;
  selfAssessmentNote: string;
  sourceType?: 'career-test' | 'journey-checkin' | 'wave-survey';
  testDurationSeconds?: number;
  serviceSatisfaction?: 1 | 2 | 3 | 4 | 5;
  needsPsychologySupport?: boolean;
  suggestedGroupNames?: string[];
  selectedMajorNames?: string[];
  selectedUniversityShorts?: string[];
  preferredRegion?: string;
  financialCondition?: string;
  priorityFactor?: string;
}

export interface SurveyWave {
  id: string;
  title: string;
  schoolGroup: string;
  createdAt: string;
  status: 'Đang mở' | 'Đã chốt';
  targetCount: number;
  description: string;
}

export interface CounselingBooking {
  id: string;
  createdAt: string;
  topic: string;
  preferredTime: string;
  note: string;
  status: 'Đã ghi nhận chờ cố vấn' | 'Đã xác nhận';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'gemini' | 'demo';
}

export interface UserWorkspaceData {
  userId: string;
  onboardingCompleted: boolean;
  onboardingStep: number;
  productTourStatus: ProductTourStatus;
  productTourStep: number;
  profile: StudentProfile;
  shortlistedProgramIds: string[];
  shortlistedMajorIds: string[];
  savedStrategies: SavedStrategyRecord[];
  scenarios: AdmissionScenario[];
  wishes: WishItem[];
  journalEntries: JournalEntry[];
  overloadHistory: OverloadSnapshot[];
  decisionTimeSeconds: number;
  choiceChangeCount: number;
  surveyConsentGranted: boolean;
  personalSurveySubmissions: BehavioralSurveyEntry[];
  counselingChatHistory: ChatMessage[];
  counselingBookings: CounselingBooking[];
}
