/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StudyHubProvider, useStudyHub } from './context/StudyHubContext';
import { ServiceWorkerUpdateProvider } from './context/ServiceWorkerUpdateContext';
import { PWAInstallProvider } from './context/PWAInstallContext';
import { LightingThemeProvider } from './context/LightingThemeContext';
import { FocusTimerProvider } from './context/FocusTimerContext';
import { ServiceWorkerUpdatePrompt } from './components/ServiceWorkerUpdatePrompt';
import { StudyHubLogo } from './components/StudyHubLogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingWizard } from './components/OnboardingWizard';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { GovtServicesView } from './components/GovtServicesView';
import { AITeacherView } from './components/AITeacherView';
import { SmartNotesView } from './components/SmartNotesView';
import { FlashcardsRevisionView } from './components/FlashcardsRevisionView';
import { MindMapView } from './components/MindMapView';
import { QuizExamsView } from './components/QuizExamsView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { FocusZoneView } from './components/FocusZoneView';
import { LibraryView } from './components/LibraryView';
import { CommunityView } from './components/CommunityView';
import { CareerExplorerView } from './components/CareerExplorerView';
import { ProgressView } from './components/ProgressView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { AdminDashboardView } from './components/AdminDashboardView';

const StudyHubAppContent: React.FC = () => {
  const {
    authReady,
    firebaseUser,
    isOfflineGuest,
    profile,
    activeSection,
    showOnboarding,
    setShowOnboarding,
  } = useStudyHub();

  // Wait for Firebase auth resolution unless offline guest mode is active
  if (!authReady && !isOfflineGuest) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6">
        <StudyHubLogo size="xl" className="mb-4 animate-pulse" />
        <h1 className="font-display text-xl font-bold tracking-tight">স্টাডি হাব</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          আপনার পড়াশোনার জগৎ প্রস্তুত হচ্ছে…
        </p>
      </div>
    );
  }

  const isAuthenticated = Boolean(firebaseUser || isOfflineGuest);
  if (!isAuthenticated || !profile) {
    return <AuthScreen />;
  }

  if (showOnboarding) {
    return (
      <OnboardingWizard
        onClose={profile.onboardingCompleted ? () => setShowOnboarding(false) : undefined}
      />
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'govt-services':
        return <GovtServicesView />;
      case 'ai-teacher':
        return <AITeacherView />;
      case 'notes':
        return <SmartNotesView />;
      case 'flashcards':
        return <FlashcardsRevisionView />;
      case 'mindmap':
        return <MindMapView />;
      case 'exams':
        return <QuizExamsView />;
      case 'planner':
        return <StudyPlannerView />;
      case 'focus':
        return <FocusZoneView />;
      case 'library':
        return <LibraryView />;
      case 'community':
        return <CommunityView />;
      case 'career':
        return <CareerExplorerView />;
      case 'progress':
        return <ProgressView />;
      case 'settings':
        return <ProfileSettingsView />;
      case 'admin':
        return <AdminDashboardView />;
      default:
        return <DashboardView />;
    }
  };

  const reduceMotion = Boolean(profile.reducedMotion);

  return (
    <AppShell>
      {reduceMotion ? (
        <div key={activeSection}>{renderSection()}</div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {renderSection()}
          </motion.div>
        </AnimatePresence>
      )}
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StudyHubProvider>
        <PWAInstallProvider>
          <LightingThemeProvider>
            <FocusTimerProvider>
              <ServiceWorkerUpdateProvider>
                <StudyHubAppContent />
                <ServiceWorkerUpdatePrompt />
              </ServiceWorkerUpdateProvider>
            </FocusTimerProvider>
          </LightingThemeProvider>
        </PWAInstallProvider>
      </StudyHubProvider>
    </ErrorBoundary>
  );
}
