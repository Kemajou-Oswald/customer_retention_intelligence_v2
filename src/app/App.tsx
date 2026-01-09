import { useState, useMemo } from 'react';
import { TimeHorizonProvider } from './context/TimeHorizonContext';
import { AnalysisProvider } from './context/AnalysisContext';
import { generateClients, Client, actionLogs } from './data/clientsData';
import { BarChart3 } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { SearchBar } from './components/SearchBar';
import { AnalysisBanner } from './components/AnalysisBanner';
import { RecommendedActions } from './components/RecommendedActions';
import { TimeHorizonSelector } from './components/TimeHorizonSelector';
import { DashboardUnifie } from './components/DashboardUnifie';
import { ChurnIntelligence } from './components/ChurnIntelligence';
import { DormanceIntelligence } from './components/DormanceIntelligence';
import { CampagnesActions } from './components/CampagnesActions';
import { HistoriqueActions } from './components/HistoriqueActions';
import { HistoriqueLogs } from './components/HistoriqueLogs';
import { ParametresIA } from './components/ParametresIA';
import { ProfilClient360 } from './components/ProfilClient360';
import { AnalysisWizard } from './components/AnalysisWizard';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showAnalysisWizard, setShowAnalysisWizard] = useState(false);

  // Générer les clients une seule fois
  const clients = useMemo(() => generateClients(), []);

  const handleLaunchCampaign = () => {
    setActiveView('campagnes');
  };

  const handleLaunchReactivation = (clientIds: string[]) => {
    alert(`Campagne de réactivation lancée pour ${clientIds.length} clients !`);
  };

  return (
    <AnalysisProvider>
      <TimeHorizonProvider>
        <div className="min-h-screen" style={{ backgroundColor: '#F4F6F9' }}>
          {/* Sidebar */}
          <Sidebar activeView={activeView} setActiveView={setActiveView} />

          {/* Main Content */}
          <div className="ml-64 min-h-screen">
            {/* Top Bar */}
            <div className="sticky top-0 z-30 bg-white border-b border-gray-200 px-8 py-4">
              <div className="flex items-center justify-between">
                <SearchBar clients={clients} onSelectClient={setSelectedClient} />
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowAnalysisWizard(true)}
                    className="flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium shadow-lg hover:shadow-xl transition-all"
                    style={{ backgroundColor: '#cca026' }}
                  >
                    <BarChart3 className="w-5 h-5" />
                    <span>Analyser</span>
                  </button>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Dernière mise à jour</p>
                    <p className="text-xs text-gray-400">29 Déc 2025, 10:45</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-8 space-y-6">
              {/* Analysis Banner - Seulement sur Dashboard, Churn, Dormance */}
              {(activeView === 'dashboard' || activeView === 'churnIntelligence' || activeView === 'dormanceIntelligence') && (
                <AnalysisBanner />
              )}

              {/* Recommended Actions - Avec filtrage par type selon la page */}
              {activeView === 'dashboard' && <RecommendedActions filterType="all" />}
              {activeView === 'churnIntelligence' && <RecommendedActions filterType="churn" />}
              {activeView === 'dormanceIntelligence' && <RecommendedActions filterType="dormance" />}

              {/* Sélecteur d'Horizon Temporel Global */}
              {(activeView === 'dashboard' || activeView === 'churnIntelligence' || activeView === 'dormanceIntelligence') && (
                <TimeHorizonSelector />
              )}

              {activeView === 'dashboard' && (
                <DashboardUnifie 
                  clients={clients} 
                  onSelectClient={setSelectedClient}
                  onLaunchCampaign={handleLaunchCampaign}
                />
              )}
            
              {activeView === 'churnIntelligence' && (
                <ChurnIntelligence clients={clients} onSelectClient={setSelectedClient} />
              )}
            
              {activeView === 'dormanceIntelligence' && (
                <DormanceIntelligence 
                  clients={clients} 
                  onSelectClient={setSelectedClient}
                  onLaunchReactivation={handleLaunchReactivation}
                />
              )}

              {activeView === 'campagnes' && (
                <CampagnesActions clients={clients} />
              )}
            
              {activeView === 'historiqueActions' && (
                <HistoriqueActions clients={clients} onSelectClient={setSelectedClient} />
              )}
            
              {activeView === 'historique' && (
                <HistoriqueLogs logs={actionLogs} />
              )}
            
              {activeView === 'settings' && (
                <ParametresIA />
              )}
            </div>
          </div>

          {/* Modal Client */}
          {selectedClient && (
            <ProfilClient360 
              client={selectedClient} 
              onClose={() => setSelectedClient(null)} 
            />
          )}

          {/* Analysis Wizard */}
          {showAnalysisWizard && (
            <AnalysisWizard 
              onClose={() => setShowAnalysisWizard(false)} 
            />
          )}
        </div>
      </TimeHorizonProvider>
    </AnalysisProvider>
  );
}