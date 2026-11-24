import { useState } from 'react';
import { GameProvider, useGame } from './ui/GameContext';
import { Footer, LevelUpModal, Toasts } from './ui/components/common';
import { Hud } from './ui/components/Hud';
import { LevelSelectScreen, ProfilesScreen, TimeLockModal, TitleScreen, TutorialScreen } from './ui/screens/Start';
import { HubScreen } from './ui/screens/Hub';
import { WorldMapScreen } from './ui/screens/WorldMap';
import { EncounterScreen, LandScreen } from './ui/screens/Land';
import { MissionScreen } from './ui/screens/Mission';
import { CharacterScreen, InventoryScreen } from './ui/screens/Inventory';
import { AchievementsScreen, JournalScreen } from './ui/screens/Journal';
import { StatsScreen } from './ui/screens/Stats';
import { PracticeScreen } from './ui/screens/Practice';
import { SettingsScreen } from './ui/screens/Settings';
import { TeacherScreen } from './ui/screens/Teacher';
import { EndingScreen } from './ui/screens/Ending';
import { T } from './game/i18n';

const NO_HUD = new Set(['title', 'profiles', 'level', 'tutorial', 'teacher', 'ending']);
const NEEDS_SAVE = new Set(['tutorial', 'hub', 'map', 'land', 'mission', 'encounter', 'practice', 'inventory', 'character', 'journal', 'achievements', 'stats', 'settings', 'ending']);

function Router() {
  const { screen, save, teacher } = useGame();
  const [unlockedDate, setUnlockedDate] = useState<string | null>(null);
  if (NEEDS_SAVE.has(screen.id) && !save) return <ProfilesScreen />;
  const limitHit = !!save && teacher.dailyLimitMin > 0 && save.playToday.seconds >= teacher.dailyLimitMin * 60 && unlockedDate !== save.playToday.date && screen.id !== 'teacher';
  let content;
  switch (screen.id) {
    case 'title': content = <TitleScreen />; break;
    case 'profiles': content = <ProfilesScreen />; break;
    case 'level': content = <LevelSelectScreen />; break;
    case 'tutorial': content = <TutorialScreen />; break;
    case 'hub': content = <HubScreen />; break;
    case 'map': content = <WorldMapScreen />; break;
    case 'land': content = <LandScreen key={screen.land} landId={screen.land} />; break;
    case 'encounter': content = <EncounterScreen key={screen.locationId} landId={screen.land} locationId={screen.locationId} />; break;
    case 'mission': content = <MissionScreen key={screen.missionId} missionId={screen.missionId} />; break;
    case 'practice': content = <PracticeScreen initial={screen.category} />; break;
    case 'inventory': content = <InventoryScreen />; break;
    case 'character': content = <CharacterScreen />; break;
    case 'journal': content = <JournalScreen />; break;
    case 'achievements': content = <AchievementsScreen />; break;
    case 'stats': content = <StatsScreen />; break;
    case 'settings': content = <SettingsScreen />; break;
    case 'teacher': content = <TeacherScreen />; break;
    case 'ending': content = <EndingScreen />; break;
  }
  return (
    <>
      {save && !NO_HUD.has(screen.id) && <Hud />}
      <main id="main" className={`main screen-${screen.id}`}>{content}</main>
      {limitHit && <TimeLockModal onUnlock={() => setUnlockedDate(save!.playToday.date)} />}
    </>
  );
}

export default function App() {
  return (
    <GameProvider>
      <div className="app">
        <a href="#main" className="skip-link">{T("Przejdź do treści", "Skip to content")}</a>
        <Router />
        <Footer />
        <Toasts />
        <LevelUpModal />
      </div>
    </GameProvider>
  );
}
