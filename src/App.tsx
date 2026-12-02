/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { ProfileView } from './components/ProfileView';
import { StrategyCenterView } from './components/StrategyCenterView';
import { CounselingRoomView } from './components/CounselingRoomView';
import { SurveyAdminView } from './components/SurveyAdminView';
import { ProductTour } from './components/ProductTour';

function SmartUniChoiceRouter() {
  const { ready, activeAccount, workspace, activeNav, authOpen } = useWorkspace();

  if (!ready || !workspace) {
    return (
      <div className="min-h-screen bg-[#F1F6F2] flex items-center justify-center text-sm font-medium text-[#3D574C]">
        Đang tải Smart UniChoice...
      </div>
    );
  }

  if (authOpen) {
    return <AuthScreen />;
  }

  if (activeAccount && !workspace.onboardingCompleted) {
    return <OnboardingFlow />;
  }

  const isTeacherOrAdmin = activeAccount?.role === 'teacher' || activeAccount?.role === 'admin';

  return (
    <>
      <AppShell>
        {activeNav === 'home' && <DashboardView />}
        {activeNav === 'profile' && <ProfileView />}
        {activeNav === 'strategy' && <StrategyCenterView />}
        {activeNav === 'counseling' && <CounselingRoomView />}
        {activeNav === 'survey-admin' && isTeacherOrAdmin && <SurveyAdminView />}
      </AppShell>
      <ProductTour />
    </>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <SmartUniChoiceRouter />
    </WorkspaceProvider>
  );
}
