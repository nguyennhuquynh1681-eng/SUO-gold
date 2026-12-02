import {
  AdmissionMethodCode,
  BehavioralSurveyEntry,
  StudentProfile,
  SurveyWave,
  UniversityProgram,
  UserAccount,
  UserRole,
  UserWorkspaceData,
} from '../types';
import {
  DEMO_BEHAVIORAL_SURVEYS,
  INITIAL_SURVEY_WAVES,
  UNIVERSITY_PROGRAMS,
} from '../data/mockDataset';

const ACCOUNTS_KEY = 'smart_unichoice_accounts_v2';
const ACTIVE_USER_KEY = 'smart_unichoice_active_user_v2';
const WORKSPACE_PREFIX = 'smart_unichoice_workspace_v2_';
const SURVEY_WAVES_KEY = 'smart_unichoice_survey_waves_v2';
const SURVEY_ENTRIES_KEY = 'smart_unichoice_survey_entries_v2';
const CUSTOM_PROGRAMS_KEY = 'smart_unichoice_custom_programs_v2';
export const GUEST_USER_ID = 'guest';

export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let hash = 0;
  const raw = `${salt}:${password}`;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export function generateSalt(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createEmptyProfile(fullName: string): StudentProfile {
  return {
    fullName,
    grade: 'Lớp 12',
    graduationYear: 2026,
    livingAreaPriority: 'KV2',
    livingProvince: 'Hà Nội',
    preferredRegion: 'Toàn quốc',
    gpa10: null,
    gpa11: null,
    gpa12: null,
    subjectGrades: {},
    strongSubjects: [],
    estimatedExamScore: null,
    examScoreOrigin: 'estimated',
    dgnlSystem: 'HCM_1200',
    dgnlScore: null,
    dgnlOrigin: 'estimated',
    dgtdScore: null,
    dgtdOrigin: 'estimated',
    ieltsScore: null,
    ieltsOrigin: 'actual',
    otherLanguageCert: '',
    internationalCerts: [],
    satScore: null,
    awards: [],
    favoriteMajorGroups: [],
    interestedUniversityIds: [],
    interests: [],
    skills: [],
    careerDirection: '',
    financialCondition: '30–50 triệu/năm',
    personalConditionsNote: '',
    surveyResult: null,
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultWorkspace(userId: string, fullName: string): UserWorkspaceData {
  const today = new Date().toISOString().slice(5, 10).split('-').reverse().join('/');
  return {
    userId,
    onboardingCompleted: false,
    onboardingStep: 0,
    productTourStatus: 'unseen',
    productTourStep: 0,
    profile: createEmptyProfile(fullName),
    shortlistedProgramIds: [],
    shortlistedMajorIds: [],
    savedStrategies: [],
    scenarios: [],
    wishes: [],
    journalEntries: [],
    overloadHistory: [
      {
        date: today,
        optionsCount: 0,
        decisionMinutes: 0,
        changeCount: 0,
        hesitation: 3,
        confidence: 3,
      },
    ],
    decisionTimeSeconds: 0,
    choiceChangeCount: 0,
    surveyConsentGranted: false,
    personalSurveySubmissions: [],
    counselingChatHistory: [],
    counselingBookings: [],
  };
}

export function createGuestWorkspace(): UserWorkspaceData {
  return {
    ...createDefaultWorkspace(GUEST_USER_ID, 'bạn'),
    onboardingCompleted: true,
    onboardingStep: 4,
    productTourStatus: 'completed',
    productTourStep: 0,
  };
}

function buildStudent1Workspace(userId: string): UserWorkspaceData {
  return {
    userId,
    onboardingCompleted: true,
    onboardingStep: 4,
    productTourStatus: 'unseen',
    productTourStep: 0,
    profile: {
      fullName: 'Nguyễn Minh Anh',
      grade: 'Lớp 12',
      graduationYear: 2026,
      livingAreaPriority: 'KV3',
      livingProvince: 'Hà Nội',
      preferredRegion: 'Miền Bắc',
      gpa10: 8.6,
      gpa11: 8.8,
      gpa12: 8.9,
      subjectGrades: { Toán: 9.0, 'Tiếng Anh': 8.9, 'Vật lý': 8.5, 'Ngữ văn': 8.0, 'Tin học': 9.2 },
      strongSubjects: ['Toán', 'Tiếng Anh', 'Tin học'],
      estimatedExamScore: 26.8,
      examScoreOrigin: 'estimated',
      dgnlSystem: 'HN_150',
      dgnlScore: 108,
      dgnlOrigin: 'actual',
      dgtdScore: null,
      dgtdOrigin: 'estimated',
      ieltsScore: 6.5,
      ieltsOrigin: 'actual',
      otherLanguageCert: '',
      internationalCerts: [],
      satScore: null,
      awards: ['Chưa có giải thưởng học thuật'],
      favoriteMajorGroups: ['Công nghệ & Kỹ thuật', 'Kinh tế & Quản trị'],
      interestedUniversityIds: ['uet', 'neu', 'ptit'],
      interests: ['Lập trình & Công nghệ', 'Kinh doanh & Thị trường'],
      skills: ['Tư duy phản biện', 'Giao tiếp ngoại ngữ'],
      careerDirection: 'Công nghệ thông tin hoặc Kinh tế số',
      financialCondition: '30–50 triệu/năm',
      personalConditionsNote: 'Ưu tiên trường công lập tại Hà Nội có liên kết doanh nghiệp.',
      surveyResult: null,
      updatedAt: '2026-11-28T09:00:00.000Z',
    },
    shortlistedProgramIds: ['uet::it-cs', 'neu::digital-econ', 'ptit::it-cs'],
    shortlistedMajorIds: ['it-cs', 'digital-econ'],
    savedStrategies: [
      {
        id: 'strat-seed-1',
        programId: 'neu::digital-econ',
        universityName: 'Đại học Kinh tế Quốc dân',
        majorName: 'Kinh tế số & Thương mại điện tử',
        targetYear: 2026,
        recommendedMethods: [
          {
            tier: 'ƯU TIÊN 1',
            methodLabel: 'Xét tuyển kết hợp chứng chỉ Tiếng Anh (IELTS) + THPT',
            methodCode: 'KET_HOP',
            whySelected: 'Tận dụng sẵn IELTS 6.5 quy đổi môn Anh mà không tốn thêm thời gian thi chứng chỉ mới.',
          },
          {
            tier: 'ƯU TIÊN 2',
            methodLabel: 'Điểm thi tốt nghiệp THPT',
            methodCode: 'THPT',
            whySelected: 'Bổ sung kênh xét tuyển chính thức song song với điểm thi thử 26.8/30.',
          },
        ],
        savedAt: '2026-11-29T09:00:00.000Z',
      },
    ],
    scenarios: [
      {
        id: 'sc-seed-1',
        name: 'Kịch bản điểm hiện tại (26.8 · IELTS 6.5)',
        createdAt: '2026-11-28T10:00:00.000Z',
        programId: 'neu::digital-econ',
        universityName: 'Đại học Kinh tế Quốc dân',
        majorName: 'Kinh tế số & Thương mại điện tử',
        examScore: 26.8,
        gpaAverage: 8.77,
        dgnlScore: 108,
        dgtdScore: 0,
        ieltsScore: 6.5,
        selectedMethodCode: 'KET_HOP',
        isHypothetical: false,
        notes: 'Dùng dữ liệu thực tế từ hồ sơ.',
      },
    ],
    wishes: [
      {
        id: 'w-1',
        order: 1,
        programId: 'uet::it-cs',
        methodId: 'uet-it-thpt',
        majorId: 'it-cs',
        majorName: 'Công nghệ thông tin',
        universityName: 'Trường ĐH Công nghệ – ĐHQGHN',
        region: 'Miền Bắc',
        tuitionMillionAvg: 37,
        methodCode: 'THPT',
        methodLabel: 'Điểm thi tốt nghiệp THPT',
        passionLevel: 5,
        tier: 'Mơ ước',
        verificationStatus: 'Tham khảo',
        note: 'Ngành yêu thích nhất.',
        addedAt: '2026-11-28T10:15:00.000Z',
      },
      {
        id: 'w-2',
        order: 2,
        programId: 'neu::digital-econ',
        methodId: 'neu-de-kethop',
        majorId: 'digital-econ',
        majorName: 'Kinh tế số & Thương mại điện tử',
        universityName: 'Đại học Kinh tế Quốc dân',
        region: 'Miền Bắc',
        tuitionMillionAvg: 36,
        methodCode: 'KET_HOP',
        methodLabel: 'Xét tuyển kết hợp chứng chỉ Tiếng Anh (IELTS) + THPT',
        passionLevel: 4,
        tier: 'Phù hợp',
        verificationStatus: 'Tham khảo',
        note: 'Tận dụng IELTS 6.5.',
        addedAt: '2026-11-28T10:20:00.000Z',
      },
      {
        id: 'w-3',
        order: 3,
        programId: 'ptit::it-cs',
        methodId: 'ptit-it-hocba',
        majorId: 'it-cs',
        majorName: 'Công nghệ thông tin',
        universityName: 'Học viện Công nghệ Bưu chính Viễn thông',
        region: 'Miền Bắc',
        tuitionMillionAvg: 30,
        methodCode: 'HOC_BA',
        methodLabel: 'Xét tuyển kết hợp / Học bạ (DEMO)',
        passionLevel: 4,
        tier: 'An toàn tương đối',
        verificationStatus: 'DEMO',
        note: 'Phương án dự phòng công lập.',
        addedAt: '2026-11-28T10:25:00.000Z',
      },
    ],
    journalEntries: [
      {
        id: 'j-1',
        createdAt: '2026-11-28T10:30:00.000Z',
        updatedAt: '2026-11-28T10:30:00.000Z',
        majorName: 'Kinh tế số & Thương mại điện tử',
        universityName: 'Đại học Kinh tế Quốc dân',
        methodLabel: 'Xét kết hợp IELTS',
        status: 'Ưu tiên',
        reasonChosen: 'Tận dụng được chứng chỉ IELTS 6.5 có sẵn.',
        reasonEliminated: '',
        changeFactor: 'Smart Method Matching gợi ý tập trung 2 phương thức thay vì thi thêm ĐGTD.',
        hesitationLevel: 2,
        confidenceLevel: 4,
      },
    ],
    overloadHistory: [
      { date: '18/11', optionsCount: 9, decisionMinutes: 65, changeCount: 4, hesitation: 5, confidence: 2 },
      { date: '24/11', optionsCount: 5, decisionMinutes: 42, changeCount: 2, hesitation: 3, confidence: 3 },
      { date: '29/11', optionsCount: 3, decisionMinutes: 28, changeCount: 1, hesitation: 2, confidence: 4 },
    ],
    decisionTimeSeconds: 1680,
    choiceChangeCount: 2,
    surveyConsentGranted: true,
    personalSurveySubmissions: [],
    counselingChatHistory: [],
    counselingBookings: [],
  };
}

export class LocalStorageRepository {
  private initialized = false;

  async ensureSeeded(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    const existing = this.getAccounts();
    if (existing.length === 0) {
      const salt1 = 'suc_v2_ma';
      const salt2 = 'suc_v2_dn';
      const saltT = 'suc_v2_teacher';
      const hash1 = await hashPassword('demo1234', salt1);
      const hash2 = await hashPassword('demo1234', salt2);
      const hashT = await hashPassword('demo1234', saltT);

      const accounts: UserAccount[] = [
        {
          id: 'user-student-minhanh',
          fullName: 'Nguyễn Minh Anh',
          email: 'minh.anh@student.edu.vn',
          passwordHash: hash1,
          salt: salt1,
          role: 'student',
          avatarColor: '#2563EB',
          notificationPrefs: { admissionDeadlines: true, regulationUpdates: true, profileReminders: true },
          createdAt: '2026-11-18T08:00:00.000Z',
          isDemoPreset: true,
        },
        {
          id: 'user-student-ducnhan',
          fullName: 'Nguyễn Đức Nhân',
          email: 'duc.nhan@student.edu.vn',
          passwordHash: hash2,
          salt: salt2,
          role: 'student',
          avatarColor: '#6D28D9',
          notificationPrefs: { admissionDeadlines: true, regulationUpdates: true, profileReminders: false },
          createdAt: '2026-11-21T08:00:00.000Z',
          isDemoPreset: true,
        },
        {
          id: 'user-teacher-thuha',
          fullName: 'Cô Trần Thu Hà (Tổ Tư vấn)',
          email: 'co.van@thpt.edu.vn',
          passwordHash: hashT,
          salt: saltT,
          role: 'teacher',
          avatarColor: '#0F294A',
          notificationPrefs: { admissionDeadlines: true, regulationUpdates: true, profileReminders: false },
          createdAt: '2026-11-10T08:00:00.000Z',
          isDemoPreset: true,
        },
      ];

      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
      this.saveWorkspace(buildStudent1Workspace('user-student-minhanh'));
      const nhanWs = createDefaultWorkspace('user-student-ducnhan', 'Nguyễn Đức Nhân');
      nhanWs.onboardingCompleted = true;
      nhanWs.onboardingStep = 4;
      nhanWs.profile.grade = 'Lớp 11';
      nhanWs.profile.graduationYear = 2027;
      nhanWs.profile.strongSubjects = ['Tiếng Anh', 'Ngữ văn'];
      nhanWs.profile.ieltsScore = 7.0;
      nhanWs.profile.estimatedExamScore = 25.5;
      nhanWs.profile.gpa10 = 8.4;
      nhanWs.profile.gpa11 = 8.5;
      this.saveWorkspace(nhanWs);

      const teacherWs = createDefaultWorkspace('user-teacher-thuha', 'Cô Trần Thu Hà');
      teacherWs.onboardingCompleted = true;
      teacherWs.productTourStatus = 'completed';
      this.saveWorkspace(teacherWs);
    }

    if (!localStorage.getItem(SURVEY_WAVES_KEY)) {
      localStorage.setItem(SURVEY_WAVES_KEY, JSON.stringify(INITIAL_SURVEY_WAVES));
    }
    if (!localStorage.getItem(SURVEY_ENTRIES_KEY)) {
      localStorage.setItem(SURVEY_ENTRIES_KEY, JSON.stringify(DEMO_BEHAVIORAL_SURVEYS));
    }
  }

  getAccounts(): UserAccount[] {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as UserAccount[];
    } catch {
      return [];
    }
  }

  saveAccounts(accounts: UserAccount[]): void {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  getActiveUserId(): string | null {
    return localStorage.getItem(ACTIVE_USER_KEY);
  }

  setActiveUserId(userId: string | null): void {
    if (userId) {
      localStorage.setItem(ACTIVE_USER_KEY, userId);
    } else {
      localStorage.removeItem(ACTIVE_USER_KEY);
    }
  }

  async registerAccount(
    fullName: string,
    emailOrUsername: string,
    password: string,
    role: UserRole = 'student'
  ): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
    await this.ensureSeeded();
    const normalized = emailOrUsername.trim().toLowerCase();
    if (!fullName.trim() || !normalized || password.length < 4) {
      return {
        ok: false,
        error: 'Vui lòng nhập đầy đủ họ tên, email/tên đăng nhập và mật khẩu tối thiểu 4 ký tự.',
      };
    }
    const accounts = this.getAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'Email hoặc tên đăng nhập này đã tồn tại.' };
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const newAccount: UserAccount = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: fullName.trim(),
      email: normalized,
      passwordHash,
      salt,
      role,
      avatarColor: role === 'teacher' ? '#0F294A' : '#2563EB',
      notificationPrefs: { admissionDeadlines: true, regulationUpdates: true, profileReminders: true },
      createdAt: new Date().toISOString(),
    };

    accounts.push(newAccount);
    this.saveAccounts(accounts);
    this.saveWorkspace(createDefaultWorkspace(newAccount.id, newAccount.fullName));
    this.setActiveUserId(newAccount.id);
    return { ok: true, account: newAccount };
  }

  async login(
    emailOrUsername: string,
    password: string
  ): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
    await this.ensureSeeded();
    const normalized = emailOrUsername.trim().toLowerCase();
    const accounts = this.getAccounts();
    const found =
      accounts.find((a) => a.email.toLowerCase() === normalized) ??
      accounts.find((a) => a.fullName.toLowerCase() === normalized);
    if (!found) return { ok: false, error: 'Không tìm thấy tài khoản này.' };

    const candidateHash = await hashPassword(password, found.salt);
    if (candidateHash !== found.passwordHash) {
      return { ok: false, error: 'Mật khẩu chưa chính xác.' };
    }

    this.setActiveUserId(found.id);
    return { ok: true, account: found };
  }

  async resetPassword(
    emailOrUsername: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> {
    await this.ensureSeeded();
    const normalized = emailOrUsername.trim().toLowerCase();
    if (newPassword.length < 4) {
      return { ok: false, error: 'Mật khẩu mới cần tối thiểu 4 ký tự.' };
    }
    const accounts = this.getAccounts();
    const idx = accounts.findIndex((a) => a.email.toLowerCase() === normalized);
    if (idx === -1) {
      return { ok: false, error: 'Không tìm thấy tài khoản với email/tên đăng nhập này.' };
    }
    const salt = generateSalt();
    const passwordHash = await hashPassword(newPassword, salt);
    accounts[idx] = { ...accounts[idx], salt, passwordHash };
    this.saveAccounts(accounts);
    return { ok: true };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (newPassword.length < 4) {
      return { ok: false, error: 'Mật khẩu mới cần tối thiểu 4 ký tự.' };
    }
    const accounts = this.getAccounts();
    const idx = accounts.findIndex((a) => a.id === userId);
    if (idx === -1) return { ok: false, error: 'Không tìm thấy tài khoản.' };

    const curHash = await hashPassword(currentPassword, accounts[idx].salt);
    if (curHash !== accounts[idx].passwordHash) {
      return { ok: false, error: 'Mật khẩu hiện tại chưa đúng.' };
    }
    const salt = generateSalt();
    const passwordHash = await hashPassword(newPassword, salt);
    accounts[idx] = { ...accounts[idx], salt, passwordHash };
    this.saveAccounts(accounts);
    return { ok: true };
  }

  updateAccount(userId: string, patch: Partial<UserAccount>): UserAccount | null {
    const accounts = this.getAccounts();
    const idx = accounts.findIndex((a) => a.id === userId);
    if (idx === -1) return null;
    accounts[idx] = { ...accounts[idx], ...patch };
    this.saveAccounts(accounts);
    return accounts[idx];
  }

  switchToAccount(userId: string): UserAccount | null {
    const found = this.getAccounts().find((a) => a.id === userId);
    if (!found) return null;
    this.setActiveUserId(found.id);
    return found;
  }

  getWorkspace(userId: string, fallbackName = 'Học sinh'): UserWorkspaceData {
    try {
      const raw = localStorage.getItem(`${WORKSPACE_PREFIX}${userId}`);
      if (!raw) {
        const fresh = createDefaultWorkspace(userId, fallbackName);
        this.saveWorkspace(fresh);
        return fresh;
      }
      return { ...createDefaultWorkspace(userId, fallbackName), ...(JSON.parse(raw) as UserWorkspaceData) };
    } catch {
      return createDefaultWorkspace(userId, fallbackName);
    }
  }

  getGuestWorkspace(): UserWorkspaceData {
    try {
      const raw = localStorage.getItem(`${WORKSPACE_PREFIX}${GUEST_USER_ID}`);
      if (!raw) {
        const fresh = createGuestWorkspace();
        this.saveWorkspace(fresh);
        return fresh;
      }
      return { ...createGuestWorkspace(), ...(JSON.parse(raw) as UserWorkspaceData), userId: GUEST_USER_ID, onboardingCompleted: true };
    } catch {
      return createGuestWorkspace();
    }
  }

  saveWorkspace(workspace: UserWorkspaceData): void {
    localStorage.setItem(`${WORKSPACE_PREFIX}${workspace.userId}`, JSON.stringify(workspace));
  }

  getSurveyWaves(): SurveyWave[] {
    try {
      const raw = localStorage.getItem(SURVEY_WAVES_KEY);
      return raw ? (JSON.parse(raw) as SurveyWave[]) : INITIAL_SURVEY_WAVES;
    } catch {
      return INITIAL_SURVEY_WAVES;
    }
  }

  saveSurveyWaves(waves: SurveyWave[]): void {
    localStorage.setItem(SURVEY_WAVES_KEY, JSON.stringify(waves));
  }

  getSurveyEntries(): BehavioralSurveyEntry[] {
    try {
      const raw = localStorage.getItem(SURVEY_ENTRIES_KEY);
      return raw ? (JSON.parse(raw) as BehavioralSurveyEntry[]) : DEMO_BEHAVIORAL_SURVEYS;
    } catch {
      return DEMO_BEHAVIORAL_SURVEYS;
    }
  }

  saveSurveyEntries(entries: BehavioralSurveyEntry[]): void {
    localStorage.setItem(SURVEY_ENTRIES_KEY, JSON.stringify(entries));
  }

  getAllPrograms(): UniversityProgram[] {
    try {
      const raw = localStorage.getItem(CUSTOM_PROGRAMS_KEY);
      const custom = raw ? (JSON.parse(raw) as UniversityProgram[]) : [];
      return [...UNIVERSITY_PROGRAMS, ...custom];
    } catch {
      return UNIVERSITY_PROGRAMS;
    }
  }

  addCustomProgram(program: UniversityProgram): UniversityProgram[] {
    try {
      const raw = localStorage.getItem(CUSTOM_PROGRAMS_KEY);
      const custom = raw ? (JSON.parse(raw) as UniversityProgram[]) : [];
      const next = [program, ...custom.filter((p) => p.id !== program.id)];
      localStorage.setItem(CUSTOM_PROGRAMS_KEY, JSON.stringify(next));
      return [...UNIVERSITY_PROGRAMS, ...next];
    } catch {
      return UNIVERSITY_PROGRAMS;
    }
  }
}

export const storageRepo = new LocalStorageRepository();

export function getMethodLabel(method: AdmissionMethodCode): string {
  switch (method) {
    case 'THPT':
      return 'Điểm thi tốt nghiệp THPT';
    case 'HOC_BA':
      return 'Kết quả học tập THPT (Học bạ)';
    case 'DGNL':
      return 'Đánh giá năng lực (ĐGNL)';
    case 'DGTD':
      return 'Đánh giá tư duy (ĐGTD)';
    case 'KET_HOP':
      return 'Xét tuyển kết hợp';
    case 'CHUNG_CHI_QT':
      return 'Chứng chỉ quốc tế';
    case 'XET_TUYEN_THANG':
      return 'Xét tuyển thẳng';
    case 'KHAC':
      return 'Phương thức khác';
  }
}
