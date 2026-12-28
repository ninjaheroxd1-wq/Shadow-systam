import React from 'react';
import { ShadowProvider, useShadow } from './store/ShadowContext';
import { Shell } from './components/Shell';
import { DashboardView } from './components/DashboardView';
import { RpgHubView } from './components/RpgHubView';
import { QuestsView } from './components/QuestsView';
import { PlannerView } from './components/PlannerView';
import { ProjectsView } from './components/ProjectsView';
import { FocusView } from './components/FocusView';
import { WorldView } from './components/WorldView';
import { StoryGuildView } from './components/StoryGuildView';
import { CharacterView } from './components/CharacterView';
import { KnowledgeView } from './components/KnowledgeView';
import { AnalyticsView } from './components/AnalyticsView';
import { AiAssistantView } from './components/AiAssistantView';
import { AiStudioView } from './components/AiStudioView';
import { ShadowGameView } from './components/ShadowGameView';
import { GalleryView } from './components/GalleryView';
import { SettingsView } from './components/SettingsView';

const ActiveRoute: React.FC = () => {
  const { activeNav } = useShadow();
  switch (activeNav) {
    case 'dashboard':
      return <DashboardView />;
    case 'rpg':
      return <RpgHubView />;
    case 'quests':
      return <QuestsView />;
    case 'planner':
      return <PlannerView />;
    case 'projects':
      return <ProjectsView />;
    case 'focus':
      return <FocusView />;
    case 'world':
      return <WorldView />;
    case 'story':
      return <StoryGuildView />;
    case 'character':
      return <CharacterView />;
    case 'knowledge':
      return <KnowledgeView />;
    case 'analytics':
      return <AnalyticsView />;
    case 'ai':
      return <AiAssistantView />;
    case 'studio':
      return <AiStudioView />;
    case 'game':
      return <ShadowGameView />;
    case 'gallery':
      return <GalleryView />;
    case 'settings':
      return <SettingsView />;
    default:
      return <DashboardView />;
  }
};

export default function App() {
  return (
    <ShadowProvider>
      <Shell>
        <ActiveRoute />
      </Shell>
    </ShadowProvider>
  );
}
