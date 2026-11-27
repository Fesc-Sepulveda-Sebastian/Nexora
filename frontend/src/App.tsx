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
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<string>(() => {
    if (typeof window === 'undefined') return 'landing';
    const saved = sessionStorage.getItem('nexora_current_view');
    return saved && VALID_VIEWS.has(saved) ? saved : 'landing';
  });
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | undefined>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem('nexora_selected_creator') || undefined : undefined
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | undefined>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem('nexora_selected_campaign') || undefined : undefined
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('nexora_current_view', currentView);
    }
  }, [currentView]);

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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white">
      {/* Offline Alert Banner (RF-20 / RNF-02) */}
      <OfflineBanner />

      {/* Responsive Top Navbar */}
      <Navbar currentView={currentView} onNavigate={setCurrentView} />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <IU00_Landing onStartAuth={() => setCurrentView('auth')} />
        )}

        {currentView === 'auth' && (
          <IU01_Auth onSuccess={() => setCurrentView('marketplace')} />
        )}

        {currentView === 'marketplace' && (
          <IU02_Marketplace
            onSelectCreator={handleSelectCreator}
            onSelectCampaign={handleSelectCampaign}
            onNavigateAuth={() => setCurrentView('auth')}
          />
        )}

        {currentView === 'mediakit' && (
          <IU03_MediaKit
            creatorId={selectedCreatorId}
            onContactOrInvite={() => setCurrentView('collaboration')}
            onNavigateAuth={() => setCurrentView('auth')}
          />
        )}

        {currentView === 'create_campaign' && (
          <IU04_CampaignWizard
            onSuccess={() => setCurrentView('marketplace')}
          />
        )}

        {currentView === 'campaign_detail' && selectedCampaignId && (
          <IU05_CampaignDetail
            campaignId={selectedCampaignId}
            onBack={() => setCurrentView('marketplace')}
            onApplicationSuccess={() => setCurrentView('collaboration')}
          />
        )}

        {currentView === 'collaboration' && (
          <IU06_Collaboration
            campaignId={selectedCampaignId}
            onNavigateAuth={() => setCurrentView('auth')}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation (< 768px with touch targets >= 44x44px, only when logged in) */}
      {isAuthenticated && <BottomNav currentView={currentView} onNavigate={setCurrentView} />}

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
