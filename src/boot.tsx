import App from './App'
import { initAudio, setMusicTheme } from './game/systems/audio'
import './game/systems/gameplay'
import { loadGame, saveGame, startAutosave } from './game/systems/save'
import { onBeforeReload, setInGame } from './updates'
import { pushCloudSave } from './net/auth'
import { startWatchers } from './game/systems/watchers'
import { startGuide } from './game/systems/guide'
import { SCENES } from './game/scenes/registry'
import { useWorld } from './store/worldStore'
import { useUI } from './store/uiStore'
import { startNet } from './net/client'
import { startSocial } from './net/social'
import { startPfand } from './game/systems/pfandWorld'
import { startPickleball } from './game/systems/pickleball'
import { startSecrets } from './game/systems/secrets'
import { SECRETS_ENABLED } from './data/secrets'
import { startStory } from './game/systems/story'
import { startVisa } from './game/systems/visa'
import { startFamily } from './game/systems/family'
import { startVnStory } from './game/systems/vnStory'
import { isSandbox } from './sandbox'
import { startSandbox } from './game/systems/testMode'
import { startGems } from './game/systems/gems'
import { startPost } from './game/systems/dePost'
import { startFestivals } from './game/systems/festivals'

/**
 * The game itself, loaded after the title screen (keeps the first paint light).
 * Module side effects run once, on first import.
 */

// Restore progress before the first render, then keep saving automatically.
// No save yet (first game, or the character was deleted in Settings): pick male / female first.
// Automated tests skip it unless the URL has ?create.
const hadSave = loadGame()
// 1.43 Chơi thử: own save, endless money, test tools; a new sandbox game takes the real character's look
const sandbox = isSandbox()
const looked = sandbox && startSandbox(hadSave)
if (!hadSave && !looked && !(import.meta.env.DEV && navigator.webdriver && !location.search.includes('create'))) {
  useUI.getState().openPanel({ type: 'create' })
} else if (!hadSave && looked) {
  // 1.50 a new sandbox game still asks for the hometown
  useUI.getState().openPanel({ type: 'create', step: 'city' })
}
startAutosave()
startWatchers()
startGuide()
initAudio()
// Signed in: multiplayer room + cloud save (does nothing offline / without an account).
// The sandbox stays offline (no room, no cloud save).
if (!sandbox) {
  startSocial()
  startPickleball()
  // 1.44 München Pfand bottles shared through the server (offline: spawned locally)
  startPfand()
  startNet()
}
// 1.42 updates: we are in the game now (reload only at a good moment), and save before any reload
setInGame(true)
onBeforeReload(() => {
  saveGame()
  void pushCloudSave(true)
})
if (SECRETS_ENABLED) startSecrets()
startStory()
// 1.53 diamonds: today's login reward
startGems()
startPost()
startFestivals()
// Story 2.1 (Vietnam): office bookings + BA approval, morning family effects, cracked phone.
startVisa()
startFamily()
startVnStory()

// Background music follows the place you're in.
const applyMusic = () => {
  const scene = SCENES[useWorld.getState().scene]
  setMusicTheme(scene.indoor ? 'indoor' : scene.country)
}
applyMusic()
useWorld.subscribe(applyMusic)

export default App
