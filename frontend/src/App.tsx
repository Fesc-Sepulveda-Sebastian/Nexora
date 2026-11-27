import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { OfflineSyncProvider } from './context/OfflineSyncContext';
import { Navbar } from './components/common/Navbar';
import { BottomNav } from './components/common/BottomNav';
import { OfflineBanner } from './components/common/OfflineBanner';
import { ConflictResolutionModal } from './components/common/ConflictResolutionModal';

import { IU00_Landing } from './views/IU00_Landing';
import { IU01_Auth } from './views/IU01_Auth';
import { IU02_Marketplace } from './views/IU02_Marketplace';
import { IU03_MediaKit } from './views/IU03_MediaKit';
import { IU04_CampaignWizard } from './views/IU04_CampaignWizard';
import { IU05_CampaignDetail } from './views/IU05_CampaignDetail';
import { IU06_Collaboration } from './views/IU06_Collaboration';

const VALID_VIEWS = new Set([
  'landing',
  'auth',
  'marketplace',
  'mediakit',
  'create_campaign',
  'campaign_detail',
  'collaboration',
]);

const MainApp: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();

  // Strict Initial View Initialization: Unauthenticated visitors MUST always land on 'landing'
  const [currentView, setCurrentView] = useState<string>(() => {
    if (typeof window === 'undefined') return 'landing';
    const hasToken = Boolean(
      localStorage.getItem('nexora_token') || sessionStorage.getItem('nexora_token')
    );
    if (!hasToken) return 'landing';
    const saved = sessionStorage.getItem('nexora_current_view');
    return saved && VALID_VIEWS.has(saved) ? saved : 'landing';
  });

  const [selectedCreatorId, setSelectedCreatorId] = useState<string | undefined>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem('nexora_selected_creator') || undefined : undefined
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | undefined>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem('nexora_selected_campaign') || undefined : undefined
  );

  // Routing Middleware / Route Guard:
  // Strictly protects all private views (marketplace, mediakit, create_campaign, collaboration, etc.)
  // When unauthenticated, forces the app immediately to 'landing' (or 'auth' if intentionally opened).
  useEffect(() => {
    if (!isAuthenticated && currentView !== 'landing' && currentView !== 'auth') {
      setCurrentView('landing');
      setSelectedCreatorId(undefined);
      setSelectedCampaignId(undefined);
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('nexora_current_view');
        sessionStorage.removeItem('nexora_selected_creator');
        sessionStorage.removeItem('nexora_selected_campaign');
      }
    }
  }, [isAuthenticated, currentView]);

  useEffect(() => {
    if (typeof window !== 'undefined' && isAuthenticated) {
      sessionStorage.setItem('nexora_current_view', currentView);
    }
  }, [currentView, isAuthenticated]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (selectedCreatorId) {
        sessionStorage.setItem('nexora_selected_creator', selectedCreatorId);
      } else {
        sessionStorage.removeItem('nexora_selected_creator');
      }
    }
  }, [selectedCreatorId]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (selectedCampaignId) {
        sessionStorage.setItem('nexora_selected_campaign', selectedCampaignId);
      } else {
        sessionStorage.removeItem('nexora_selected_campaign');
      }
    }
  }, [selectedCampaignId]);

  const handleSelectCreator = (creatorId: string) => {
    setSelectedCreatorId(creatorId);
    setCurrentView('mediakit');
  };

  const handleSelectCampaign = (campaignId: string) => {
    setSelectedCampaignId(campaignId);
    setCurrentView('campaign_detail');
  };

  // Dedicated handler to view own personal panel / Media Kit
  const handleOpenMyProfile = () => {
    setSelectedCreatorId(undefined);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('nexora_selected_creator');
    }
    setCurrentView('mediakit');
  };

  // Immediate Logout: clears view, removes session items, and de-authenticates immediately
  const handleLogout = async () => {
    setCurrentView('landing');
    setSelectedCreatorId(undefined);
    setSelectedCampaignId(undefined);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('nexora_current_view');
      sessionStorage.removeItem('nexora_selected_creator');
      sessionStorage.removeItem('nexora_selected_campaign');
    }
    await logout();
  };

  // Protected View Resolution (Middleware Guard layer):
  // Ensures unauthenticated users never render internal panels
  const activeView = !isAuthenticated && currentView !== 'auth' ? 'landing' : currentView;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white">
      {/* Offline Alert Banner (RF-20 / RNF-02) */}
      <OfflineBanner />

      {/* Responsive Top Navbar */}
      <Navbar
        currentView={activeView}
        onNavigate={setCurrentView}
        onLogout={handleLogout}
        onOpenMyProfile={handleOpenMyProfile}
      />

      {/* Main Content Area guarded by Middleware */}
      <main className="flex-1">
        {activeView === 'landing' && (
          <IU00_Landing onStartAuth={() => setCurrentView('auth')} />
        )}

        {activeView === 'auth' && (
          <IU01_Auth onSuccess={() => setCurrentView('marketplace')} />
        )}

        {activeView === 'marketplace' && (
          <IU02_Marketplace
            onSelectCreator={handleSelectCreator}
            onSelectCampaign={handleSelectCampaign}
            onNavigateAuth={() => setCurrentView('auth')}
          />
        )}

        {activeView === 'mediakit' && (
          <IU03_MediaKit
            creatorId={selectedCreatorId}
            onContactOrInvite={() => setCurrentView('collaboration')}
            onNavigateAuth={() => setCurrentView('auth')}
          />
        )}

        {activeView === 'create_campaign' && (
          <IU04_CampaignWizard
            onSuccess={() => setCurrentView('marketplace')}
          />
        )}

        {activeView === 'campaign_detail' && selectedCampaignId && (
          <IU05_CampaignDetail
            campaignId={selectedCampaignId}
            onBack={() => setCurrentView('marketplace')}
            onApplicationSuccess={() => setCurrentView('collaboration')}
          />
        )}

        {activeView === 'collaboration' && (
          <IU06_Collaboration
            campaignId={selectedCampaignId}
            onNavigateAuth={() => setCurrentView('auth')}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation (< 768px with touch targets >= 44x44px, only when logged in) */}
      {isAuthenticated && (
        <BottomNav
          currentView={activeView}
          onNavigate={setCurrentView}
          onOpenMyProfile={handleOpenMyProfile}
        />
      )}

      {/* HTTP 409 Version Conflict Modal (RF-31, RNF-14) */}
      <ConflictResolutionModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <OfflineSyncProvider>
        <MainApp />
      </OfflineSyncProvider>
    </AuthProvider>
  );
}
