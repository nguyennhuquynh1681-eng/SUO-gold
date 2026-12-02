import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AdmissionScenario,
  BehavioralSurveyEntry,
  ChatMessage,
  CounselingBooking,
  JournalEntry,
  NavSection,
  QuizFocusSummary,
  SavedStrategyRecord,
  StudentProfile,
  SurveyResult,
  SurveyWave,
  UniversityProgram,
  UserAccount,
  UserRole,
  UserWorkspaceData,
  WishItem,
} from '../types';
import { storageRepo } from '../services/storage';
import { AIStatus, fetchAIStatus } from '../services/aiService';

interface WorkspaceContextValue {
  ready: boolean;
  accounts: UserAccount[];
  activeAccount: UserAccount | null;
  workspace: UserWorkspaceData | null;
  programs: UniversityProgram[];
  surveyWaves: SurveyWave[];
  surveyEntries: BehavioralSurveyEntry[];
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  strategySelectedProgramId: string;
  setStrategySelectedProgramId: (programId: string) => void;
  quizFocusSummary: QuizFocusSummary | null;
  setQuizFocusSummary: (summary: QuizFocusSummary | null) => void;
  aiStatus: AIStatus;
  authOpen: boolean;
  setAuthOpen: (open: boolean) => void;

  // Auth & Account Management
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    fullName: string,
    email: string,
    password: string,
    role?: UserRole
  ) => Promise<{ ok: boolean; error?: string }>;
  resetPassword: (email: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  updateAccountProfile: (patch: Partial<UserAccount>) => void;
  switchAccount: (userId: string) => void;
  logout: () => void;

  // Onboarding (4-step) & Tour
  setOnboardingStep: (step: number) => void;
  completeOnboarding: () => void;
  replayOnboarding: () => void;
  tourDrawerOpen: boolean;
  setTourDrawerOpen: (open: boolean) => void;
  startProductTour: () => void;
  setProductTourStep: (step: number) => void;
  completeProductTour: () => void;
  skipProductTour: () => void;

  // Profile & Behavioral Journey
  updateProfile: (patch: Partial<StudentProfile>) => void;
  saveSurveyResult: (result: SurveyResult) => void;
  applyQuizPreferences: (payload: {
    profilePatch?: Partial<StudentProfile>;
    shortlistedMajorIds?: string[];
    shortlistedProgramIds?: string[];
    surveyResult?: SurveyResult;
  }) => void;
  toggleShortlistProgram: (programId: string, majorId?: string) => void;
  saveMethodStrategy: (strategy: Omit<SavedStrategyRecord, 'id' | 'savedAt'>) => void;
  submitBehavioralSurvey: (
    entry: Omit<BehavioralSurveyEntry, 'id' | 'participantCode' | 'submittedAt'>
  ) => BehavioralSurveyEntry;
  setSurveyConsent: (granted: boolean) => void;
  clearPersonalSurveyData: () => void;

  // Admission Simulation & Wishes
  addScenario: (scenario: Omit<AdmissionScenario, 'id' | 'createdAt'>) => void;
  deleteScenario: (id: string) => void;
  addWish: (wish: Omit<WishItem, 'id' | 'order' | 'addedAt'>) => void;
  removeWish: (id: string) => void;
  moveWish: (id: string, direction: 'up' | 'down') => void;
  reorderWishIndex: (fromIdx: number, toIdx: number) => void;
  updateWishPassion: (id: string, passionLevel: 1 | 2 | 3 | 4 | 5) => void;

  // Journal
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteJournalEntry: (id: string) => void;

  // Counseling Room
  appendCounselingMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearCounselingHistory: () => void;
  createCounselingBooking: (booking: Omit<CounselingBooking, 'id' | 'createdAt' | 'status'>) => void;

  // Admission Data & Teacher Survey Management
  addCustomProgram: (program: UniversityProgram) => void;
  createSurveyWave: (wave: Omit<SurveyWave, 'id' | 'createdAt'>) => void;
  toggleWaveStatus: (waveId: string) => void;
  deleteSurveyEntryAdmin: (entryId: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function formatShortDate(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [activeAccount, setActiveAccount] = useState<UserAccount | null>(null);
  const [workspace, setWorkspace] = useState<UserWorkspaceData | null>(null);
  const [programs, setPrograms] = useState<UniversityProgram[]>([]);
  const [surveyWaves, setSurveyWaves] = useState<SurveyWave[]>([]);
  const [surveyEntries, setSurveyEntries] = useState<BehavioralSurveyEntry[]>([]);
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [strategySelectedProgramId, setStrategySelectedProgramId] = useState<string>('hust::it-cs');
  const [quizFocusSummary, setQuizFocusSummary] = useState<QuizFocusSummary | null>(null);
  const [aiStatus, setAiStatus] = useState<AIStatus>({
    geminiConfigured: false,
    model: 'gemini-4-hydrogen',
  });
  const [authOpen, setAuthOpen] = useState(false);
  const [tourDrawerOpen, setTourDrawerOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await storageRepo.ensureSeeded();
      const loadedAccounts = storageRepo.getAccounts();
      const activeId = storageRepo.getActiveUserId();
      const foundAccount = activeId ? loadedAccounts.find((a) => a.id === activeId) ?? null : null;

      if (!mounted) return;
      setAccounts(loadedAccounts);
      setActiveAccount(foundAccount);
      const allPrograms = storageRepo.getAllPrograms();
      setPrograms(allPrograms);
      setSurveyWaves(storageRepo.getSurveyWaves());
      setSurveyEntries(storageRepo.getSurveyEntries());

      const ws = foundAccount
        ? storageRepo.getWorkspace(foundAccount.id, foundAccount.fullName)
        : storageRepo.getGuestWorkspace();
      setWorkspace(ws);
      setStrategySelectedProgramId(
        ws.shortlistedProgramIds[0] || allPrograms[0]?.id || 'hust::it-cs'
      );
      setReady(true);

      const status = await fetchAIStatus();
      if (mounted) setAiStatus(status);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persistWorkspace = useCallback((updater: (prev: UserWorkspaceData) => UserWorkspaceData) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      storageRepo.saveWorkspace(next);
      return next;
    });
  }, []);

  // Track real engagement time gently every 30s while workspace is open
  useEffect(() => {
    if (!ready || !workspace) return;
    const timer = setInterval(() => {
      persistWorkspace((prev) => ({
        ...prev,
        decisionTimeSeconds: prev.decisionTimeSeconds + 30,
      }));
    }, 30000);
    return () => clearInterval(timer);
  }, [ready, Boolean(workspace), persistWorkspace]);

  const recordSnapshot = (
    prev: UserWorkspaceData,
    optionsCount: number,
    changeDelta: number,
    hesitationOverride?: number,
    confidenceOverride?: number
  ) => {
    const today = formatShortDate();
    const last = prev.overloadHistory[prev.overloadHistory.length - 1];
    const hesitation = hesitationOverride ?? last?.hesitation ?? 3;
    const confidence = confidenceOverride ?? last?.confidence ?? 3;
    const decisionMinutes = Math.max(1, Math.round(prev.decisionTimeSeconds / 60));

    const history = [...prev.overloadHistory];
    if (last && last.date === today) {
      history[history.length - 1] = {
        date: today,
        optionsCount,
        decisionMinutes,
        changeCount: last.changeCount + changeDelta,
        hesitation,
        confidence,
      };
    } else {
      history.push({
        date: today,
        optionsCount,
        decisionMinutes,
        changeCount: changeDelta,
        hesitation,
        confidence,
      });
    }
    return history.slice(-12);
  };

  // RBAC guard: ensure non-teacher/non-admin users never stay on 'survey-admin'
  useEffect(() => {
    const isAuthorized = activeAccount?.role === 'teacher' || activeAccount?.role === 'admin';
    if (activeNav === 'survey-admin' && !isAuthorized) {
      setActiveNav('home');
    }
  }, [activeNav, activeAccount]);

  const login = async (email: string, password: string) => {
    const res = await storageRepo.login(email, password);
    if (!res.ok) return { ok: false, error: res.error };
    setAccounts(storageRepo.getAccounts());
    setActiveAccount(res.account);
    const ws = storageRepo.getWorkspace(res.account.id, res.account.fullName);
    setWorkspace(ws);
    setStrategySelectedProgramId(ws.shortlistedProgramIds[0] || programs[0]?.id || 'hust::it-cs');
    setQuizFocusSummary(null);
    setActiveNav('home');
    setAuthOpen(false);
    return { ok: true };
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    role: UserRole = 'student'
  ) => {
    const res = await storageRepo.registerAccount(fullName, email, password, role);
    if (!res.ok) return { ok: false, error: res.error };
    setAccounts(storageRepo.getAccounts());
    setActiveAccount(res.account);
    const ws = storageRepo.getWorkspace(res.account.id, res.account.fullName);
    setWorkspace(ws);
    setStrategySelectedProgramId(ws.shortlistedProgramIds[0] || programs[0]?.id || 'hust::it-cs');
    setQuizFocusSummary(null);
    setActiveNav('home');
    setAuthOpen(false);
    return { ok: true };
  };

  const resetPassword = async (email: string, newPassword: string) => {
    return storageRepo.resetPassword(email, newPassword);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!activeAccount) return { ok: false, error: 'Cần đăng nhập để đổi mật khẩu.' };
    return storageRepo.changePassword(activeAccount.id, currentPassword, newPassword);
  };

  const updateAccountProfile = (patch: Partial<UserAccount>) => {
    if (!activeAccount) return;
    const updated = storageRepo.updateAccount(activeAccount.id, patch);
    if (updated) {
      setActiveAccount(updated);
      setAccounts(storageRepo.getAccounts());
      if (patch.fullName) {
        persistWorkspace((prev) => ({
          ...prev,
          profile: { ...prev.profile, fullName: patch.fullName!, updatedAt: new Date().toISOString() },
        }));
      }
    }
  };

  const switchAccount = (userId: string) => {
    const account = storageRepo.switchToAccount(userId);
    if (!account) return;
    setActiveAccount(account);
    const ws = storageRepo.getWorkspace(account.id, account.fullName);
    setWorkspace(ws);
    setStrategySelectedProgramId(ws.shortlistedProgramIds[0] || programs[0]?.id || 'hust::it-cs');
    setQuizFocusSummary(null);
    setActiveNav('home');
    setAuthOpen(false);
  };

  const logout = () => {
    storageRepo.setActiveUserId(null);
    setActiveAccount(null);
    const ws = storageRepo.getGuestWorkspace();
    setWorkspace(ws);
    setStrategySelectedProgramId(ws.shortlistedProgramIds[0] || programs[0]?.id || 'hust::it-cs');
    setQuizFocusSummary(null);
    setActiveNav('home');
    setAuthOpen(false);
  };

  const setOnboardingStep = (step: number) => {
    persistWorkspace((prev) => ({ ...prev, onboardingStep: step }));
  };

  const completeOnboarding = () => {
    persistWorkspace((prev) => ({
      ...prev,
      onboardingCompleted: true,
      onboardingStep: 4,
      productTourStatus: prev.productTourStatus === 'unseen' ? 'in_progress' : prev.productTourStatus,
      productTourStep: prev.productTourStatus === 'unseen' ? 0 : prev.productTourStep,
    }));
  };

  const replayOnboarding = () => {
    persistWorkspace((prev) => ({ ...prev, onboardingCompleted: false, onboardingStep: 0 }));
  };

  const startProductTour = () => {
    setActiveNav('home');
    persistWorkspace((prev) => ({
      ...prev,
      productTourStatus: 'in_progress',
      productTourStep: 0,
    }));
  };

  const setProductTourStep = (step: number) => {
    persistWorkspace((prev) => ({
      ...prev,
      productTourStatus: 'in_progress',
      productTourStep: step,
    }));
  };

  const completeProductTour = () => {
    setTourDrawerOpen(false);
    setActiveNav('home');
    persistWorkspace((prev) => ({
      ...prev,
      productTourStatus: 'completed',
      productTourStep: 5,
    }));
  };

  const skipProductTour = () => {
    setTourDrawerOpen(false);
    persistWorkspace((prev) => ({ ...prev, productTourStatus: 'skipped' }));
  };

  const updateProfile = (patch: Partial<StudentProfile>) => {
    persistWorkspace((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const saveSurveyResult = (result: SurveyResult) => {
    persistWorkspace((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        surveyResult: result,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const applyQuizPreferences = (payload: {
    profilePatch?: Partial<StudentProfile>;
    shortlistedMajorIds?: string[];
    shortlistedProgramIds?: string[];
    surveyResult?: SurveyResult;
  }) => {
    persistWorkspace((prev) => {
      const nextProgs = payload.shortlistedProgramIds ?? prev.shortlistedProgramIds;
      const nextMajors = payload.shortlistedMajorIds ?? prev.shortlistedMajorIds;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...(payload.profilePatch ?? {}),
          ...(payload.surveyResult ? { surveyResult: payload.surveyResult } : {}),
          updatedAt: new Date().toISOString(),
        },
        shortlistedMajorIds: nextMajors,
        shortlistedProgramIds: nextProgs,
        overloadHistory: payload.surveyResult
          ? recordSnapshot(prev, nextProgs.length + prev.wishes.length, 0)
          : prev.overloadHistory,
      };
    });
  };

  const toggleShortlistProgram = (programId: string, majorId?: string) => {
    persistWorkspace((prev) => {
      const exists = prev.shortlistedProgramIds.includes(programId);
      const nextProgs = exists
        ? prev.shortlistedProgramIds.filter((id) => id !== programId)
        : [...prev.shortlistedProgramIds, programId];
      const nextMajors =
        majorId && !exists && !prev.shortlistedMajorIds.includes(majorId)
          ? [...prev.shortlistedMajorIds, majorId]
          : prev.shortlistedMajorIds;
      const nextChanges = prev.choiceChangeCount + 1;
      return {
        ...prev,
        shortlistedProgramIds: nextProgs,
        shortlistedMajorIds: nextMajors,
        choiceChangeCount: nextChanges,
        overloadHistory: recordSnapshot(prev, nextProgs.length + prev.wishes.length, 1),
      };
    });
  };

  const saveMethodStrategy = (strategy: Omit<SavedStrategyRecord, 'id' | 'savedAt'>) => {
    persistWorkspace((prev) => {
      const record: SavedStrategyRecord = {
        ...strategy,
        id: `strat-${Date.now()}`,
        savedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        savedStrategies: [
          record,
          ...prev.savedStrategies.filter((s) => s.programId !== strategy.programId),
        ].slice(0, 10),
      };
    });
  };

  const submitBehavioralSurvey = (
    entry: Omit<BehavioralSurveyEntry, 'id' | 'participantCode' | 'submittedAt'>
  ): BehavioralSurveyEntry => {
    const currentEntries = storageRepo.getSurveyEntries();
    const existingCode = workspace?.personalSurveySubmissions[0]?.participantCode;
    const anonCode = existingCode ?? `HS-${String(currentEntries.length + 101)}`;
    const newEntry: BehavioralSurveyEntry = {
      ...entry,
      id: `bs-${Date.now()}`,
      participantCode: anonCode,
      submittedAt: new Date().toISOString(),
    };

    if (entry.consentGranted) {
      const nextEntries = [newEntry, ...currentEntries];
      storageRepo.saveSurveyEntries(nextEntries);
      setSurveyEntries(nextEntries);
    }

    persistWorkspace((prev) => ({
      ...prev,
      surveyConsentGranted: entry.consentGranted,
      personalSurveySubmissions: [newEntry, ...prev.personalSurveySubmissions],
      overloadHistory: recordSnapshot(
        prev,
        entry.optionsConsidered,
        0,
        entry.hesitationLevel,
        entry.confidenceLevel
      ),
    }));

    return newEntry;
  };

  const setSurveyConsent = (granted: boolean) => {
    persistWorkspace((prev) => ({ ...prev, surveyConsentGranted: granted }));
  };

  const clearPersonalSurveyData = () => {
    persistWorkspace((prev) => ({
      ...prev,
      surveyConsentGranted: false,
      personalSurveySubmissions: [],
    }));
  };

  const addScenario = (scenario: Omit<AdmissionScenario, 'id' | 'createdAt'>) => {
    persistWorkspace((prev) => ({
      ...prev,
      scenarios: [
        { ...scenario, id: `sc-${Date.now()}`, createdAt: new Date().toISOString() },
        ...prev.scenarios,
      ],
    }));
  };

  const deleteScenario = (id: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      scenarios: prev.scenarios.filter((s) => s.id !== id),
    }));
  };

  const addWish = (wish: Omit<WishItem, 'id' | 'order' | 'addedAt'>) => {
    persistWorkspace((prev) => {
      const nextWish: WishItem = {
        ...wish,
        id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        order: prev.wishes.length + 1,
        addedAt: new Date().toISOString(),
      };
      const nextWishes = [...prev.wishes, nextWish];
      return {
        ...prev,
        wishes: nextWishes,
        choiceChangeCount: prev.choiceChangeCount + 1,
        overloadHistory: recordSnapshot(
          prev,
          prev.shortlistedProgramIds.length + nextWishes.length,
          1
        ),
      };
    });
  };

  const removeWish = (id: string) => {
    persistWorkspace((prev) => {
      const filtered = prev.wishes
        .filter((w) => w.id !== id)
        .map((w, idx) => ({ ...w, order: idx + 1 }));
      return {
        ...prev,
        wishes: filtered,
        choiceChangeCount: prev.choiceChangeCount + 1,
        overloadHistory: recordSnapshot(
          prev,
          prev.shortlistedProgramIds.length + filtered.length,
          1
        ),
      };
    });
  };

  const moveWish = (id: string, direction: 'up' | 'down') => {
    persistWorkspace((prev) => {
      const idx = prev.wishes.findIndex((w) => w.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.wishes.length) return prev;
      const copy = [...prev.wishes];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      const reordered = copy.map((w, i) => ({ ...w, order: i + 1 }));
      return {
        ...prev,
        wishes: reordered,
        choiceChangeCount: prev.choiceChangeCount + 1,
        overloadHistory: recordSnapshot(
          prev,
          prev.shortlistedProgramIds.length + reordered.length,
          1
        ),
      };
    });
  };

  const reorderWishIndex = (fromIdx: number, toIdx: number) => {
    persistWorkspace((prev) => {
      if (
        fromIdx === toIdx ||
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= prev.wishes.length ||
        toIdx >= prev.wishes.length
      ) {
        return prev;
      }
      const copy = [...prev.wishes];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      const reordered = copy.map((w, i) => ({ ...w, order: i + 1 }));
      return {
        ...prev,
        wishes: reordered,
        choiceChangeCount: prev.choiceChangeCount + 1,
        overloadHistory: recordSnapshot(
          prev,
          prev.shortlistedProgramIds.length + reordered.length,
          1
        ),
      };
    });
  };

  const updateWishPassion = (id: string, passionLevel: 1 | 2 | 3 | 4 | 5) => {
    persistWorkspace((prev) => ({
      ...prev,
      wishes: prev.wishes.map((w) => (w.id === id ? { ...w, passionLevel } : w)),
    }));
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    persistWorkspace((prev) => {
      const now = new Date().toISOString();
      const nextEntries: JournalEntry[] = [
        { ...entry, id: `j-${Date.now()}`, createdAt: now, updatedAt: now },
        ...prev.journalEntries,
      ];
      return {
        ...prev,
        journalEntries: nextEntries,
        overloadHistory: recordSnapshot(
          prev,
          prev.shortlistedProgramIds.length + prev.wishes.length,
          1,
          entry.hesitationLevel,
          entry.confidenceLevel
        ),
      };
    });
  };

  const deleteJournalEntry = (id: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((j) => j.id !== id),
    }));
  };

  const appendCounselingMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    persistWorkspace((prev) => ({
      ...prev,
      counselingChatHistory: [
        ...prev.counselingChatHistory,
        {
          ...msg,
          id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: new Date().toISOString(),
        },
      ],
    }));
  };

  const clearCounselingHistory = () => {
    persistWorkspace((prev) => ({ ...prev, counselingChatHistory: [] }));
  };

  const createCounselingBooking = (
    booking: Omit<CounselingBooking, 'id' | 'createdAt' | 'status'>
  ) => {
    persistWorkspace((prev) => ({
      ...prev,
      counselingBookings: [
        {
          ...booking,
          id: `cb-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: 'Đã ghi nhận chờ cố vấn',
        },
        ...prev.counselingBookings,
      ],
    }));
  };

  const addCustomProgram = (program: UniversityProgram) => {
    const next = storageRepo.addCustomProgram(program);
    setPrograms(next);
  };

  const createSurveyWave = (wave: Omit<SurveyWave, 'id' | 'createdAt'>) => {
    if (activeAccount?.role !== 'teacher' && activeAccount?.role !== 'admin') return;
    const nextWave: SurveyWave = {
      ...wave,
      id: `wave-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [nextWave, ...surveyWaves];
    storageRepo.saveSurveyWaves(next);
    setSurveyWaves(next);
  };

  const toggleWaveStatus = (waveId: string) => {
    if (activeAccount?.role !== 'teacher' && activeAccount?.role !== 'admin') return;
    const next = surveyWaves.map((w) =>
      w.id === waveId
        ? { ...w, status: (w.status === 'Đang mở' ? 'Đã chốt' : 'Đang mở') as SurveyWave['status'] }
        : w
    );
    storageRepo.saveSurveyWaves(next);
    setSurveyWaves(next);
  };

  const deleteSurveyEntryAdmin = (entryId: string) => {
    if (activeAccount?.role !== 'teacher' && activeAccount?.role !== 'admin') return;
    const next = surveyEntries.filter((e) => e.id !== entryId);
    storageRepo.saveSurveyEntries(next);
    setSurveyEntries(next);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        ready,
        accounts,
        activeAccount,
        workspace,
        programs,
        surveyWaves,
        surveyEntries,
        activeNav,
        setActiveNav,
        strategySelectedProgramId,
        setStrategySelectedProgramId,
        quizFocusSummary,
        setQuizFocusSummary,
        aiStatus,
        authOpen,
        setAuthOpen,
        login,
        register,
        resetPassword,
        changePassword,
        updateAccountProfile,
        switchAccount,
        logout,
        setOnboardingStep,
        completeOnboarding,
        replayOnboarding,
        tourDrawerOpen,
        setTourDrawerOpen,
        startProductTour,
        setProductTourStep,
        completeProductTour,
        skipProductTour,
        updateProfile,
        saveSurveyResult,
        applyQuizPreferences,
        toggleShortlistProgram,
        saveMethodStrategy,
        submitBehavioralSurvey,
        setSurveyConsent,
        clearPersonalSurveyData,
        addScenario,
        deleteScenario,
        addWish,
        removeWish,
        moveWish,
        reorderWishIndex,
        updateWishPassion,
        addJournalEntry,
        deleteJournalEntry,
        appendCounselingMessage,
        clearCounselingHistory,
        createCounselingBooking,
        addCustomProgram,
        createSurveyWave,
        toggleWaveStatus,
        deleteSurveyEntryAdmin,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
