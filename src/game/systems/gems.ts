import { CONFIG } from '../../data/config'
import { decorById } from '../../data/homeDecor'
import { GEM_PAINT_FROM, GEM_PAINTS } from '../../data/vehiclesMore'
import { usePlayer } from '../../store/playerStore'
import { useFlags } from '../../store/flagsStore'
import { useUI } from '../../store/uiStore'
import { registerActions } from './actions'
import { playSfx } from './audio'
import { registerTests } from './conditions'
import { say } from './say'

/**
 * 1.53 diamonds (`usePlayer.gems`, HUD wallet `wallet-gem` → panel `gems` = ui/GemShop.tsx).
 *
 * Earn: a daily login reward with a 7-day streak (REAL calendar days, flags `gem.loginDay` 'YYYY-MM-DD' / `gem.streak`),
 * finishing a quest (main / side, watchers.ts), every achievement (watchers.ts), golden Pfand bottles at the machine
 * (pfand.ts), online pickleball wins (pickleball.ts, capped per real day: `gem.pbDay` / `gem.pbCount`).
 * Spend: the diamond wardrobe (clothes with `gems`, wardrobe.buyClothing), exclusive vehicle paints (`gem.paint.<index>`,
 * vehicles.paintVehicle), home decorations (`decor.<id>`, scenes/Home), "đi nhanh" domestic flight tickets
 * (`gem.fastPass` = how many you hold, city.flyTo(…, { fast })). Totals: `stats.gemsEarned`, `stats.gemsSpent`.
 */

const flags = () => useFlags.getState().flags
const setFlag = (k: string, v: number | string | boolean) => useFlags.getState().setFlag(k, v)
const num = (k: string) => {
  const v = flags()[k]
  return typeof v === 'number' ? v : 0
}

/** Local calendar day, 'YYYY-MM-DD'. */
export function realDay(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
const dayBefore = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  return realDay(new Date(y, m - 1, d - 1))
}

export function earnGems(n: number, why: string) {
  n = Math.round(n)
  if (n <= 0) return
  usePlayer.getState().addGems(n)
  setFlag('stats.gemsEarned', num('stats.gemsEarned') + n)
  say({ vi: `💎 +${n} kim cương · ${why}`, en: `💎 +${n} diamonds · ${why}` }, 'good')
}

/** Pay diamonds; false (with a note) when you have too few. */
export function spendGems(n: number): boolean {
  const p = usePlayer.getState()
  if (p.gems < n) {
    playSfx('wrong')
    say({ vi: `Cần ${n} kim cương, bạn mới có ${p.gems}. Đăng nhập mỗi ngày, làm nhiệm vụ và thành tựu để có thêm.`, en: `You need ${n} diamonds.` }, 'bad')
    return false
  }
  p.addGems(-n)
  setFlag('stats.gemsSpent', num('stats.gemsSpent') + n)
  return true
}

// ── earning ──────────────────────────────────────────────────────────────

/** Reward of the n-th day of a streak (1-based). */
export const loginReward = (streak: number) => {
  const list = CONFIG.gems.login
  return list[Math.min(list.length, Math.max(1, streak)) - 1]
}

/** Today's login reward, once per real day. Returns the diamonds given (0 = already claimed). */
export function claimDailyLogin(now = new Date()): number {
  const today = realDay(now)
  const last = flags()['gem.loginDay']
  if (last === today) return 0
  const streak = last === dayBefore(today) ? num('gem.streak') + 1 : 1
  setFlag('gem.loginDay', today)
  setFlag('gem.streak', streak)
  const n = loginReward(streak)
  playSfx('coin')
  earnGems(n, streak > 1 ? `đăng nhập ${streak} ngày liền` : 'quà đăng nhập hôm nay')
  return n
}

export function loginStatus(now = new Date()) {
  const today = realDay(now)
  const last = flags()['gem.loginDay']
  const claimed = last === today
  const streak = claimed ? num('gem.streak') : last === dayBefore(today) ? num('gem.streak') + 1 : 1
  return { claimed, streak, reward: loginReward(streak), next: loginReward(streak + (claimed ? 1 : 0)) }
}

export const gemsForQuest = (side: boolean, title: string) => earnGems(side ? CONFIG.gems.questSide : CONFIG.gems.questMain, `xong nhiệm vụ "${title}"`)
export const gemsForAchievement = (name: string) => earnGems(CONFIG.gems.achievement, `thành tựu "${name}"`)
export const gemsForGoldBottles = (n: number) => earnGems(n * CONFIG.gems.goldBottle, n > 1 ? `${n} chai Pfand vàng` : 'chai Pfand vàng')

/** An online pickleball win: at most `pbDailyCap` rewarded wins per real day (no farming with a friend). */
export function gemsForPickleWin() {
  const today = realDay()
  const count = flags()['gem.pbDay'] === today ? num('gem.pbCount') : 0
  if (count >= CONFIG.gems.pbDailyCap) return
  setFlag('gem.pbDay', today)
  setFlag('gem.pbCount', count + 1)
  earnGems(CONFIG.gems.pbWin, 'thắng pickleball online')
}

let started = false
/** Boot: claim today's login (a moment after the game appears, so the toast is seen) and again after midnight. */
export function startGems() {
  if (started) return
  started = true
  // not while the character is being made (a new game resets the wallet) — try again a little later
  const tryClaim = () => {
    if (useUI.getState().panel?.type === 'create') window.setTimeout(tryClaim, 5000)
    else claimDailyLogin()
  }
  window.setTimeout(tryClaim, 4000)
  window.setInterval(() => {
    if (document.visibilityState === 'visible' && useUI.getState().panel?.type !== 'create') claimDailyLogin()
  }, 10 * 60_000)
}

// ── spending ─────────────────────────────────────────────────────────────

export const fastPasses = () => num('gem.fastPass')

export function buyFastPass(): boolean {
  if (!spendGems(CONFIG.gems.fastPass)) return false
  setFlag('gem.fastPass', fastPasses() + 1)
  playSfx('till')
  say({ vi: `Có thêm 1 vé "đi nhanh" (đang có ${fastPasses()}). Dùng ở bất cứ đâu tại Việt Nam, bay ngay không cần ra sân bay.`, en: 'Fast pass bought.' }, 'good')
  return true
}

/** Used by city.flyTo(…, { fast: true }). */
export function takeFastPass(): boolean {
  const n = fastPasses()
  if (n <= 0) return false
  setFlag('gem.fastPass', n - 1)
  return true
}

export function unlockPaint(index: number): boolean {
  const p = GEM_PAINTS[index - GEM_PAINT_FROM]
  if (!p) return false
  if (flags()[`gem.paint.${index}`]) return true
  if (!spendGems(CONFIG.gems.paint)) return false
  setFlag(`gem.paint.${index}`, true)
  playSfx('success')
  say({ vi: `Đã mở khóa màu sơn "${p.name}" cho mọi xe của bạn.`, en: `Paint "${p.name}" unlocked.` }, 'good')
  return true
}

export const hasDecor = (id: string) => !!flags()[`decor.${id}`]

export function buyDecor(id: string): boolean {
  const d = decorById(id)
  if (!d || hasDecor(id)) return false
  if (!spendGems(d.gems)) return false
  setFlag(`decor.${id}`, true)
  playSfx('success')
  say({ vi: `${d.name} đã được chuyển về nhà! Về nhà xem nhé.`, en: `${d.name} delivered home.` }, 'good')
  return true
}

registerActions({
  'gem.login': () => claimDailyLogin() > 0,
  'gem.fastPass': buyFastPass,
  'gem.decor': (id?: string) => (id ? buyDecor(id) : false),
  'gem.paint': (i?: string) => unlockPaint(Number(i)),
})

registerTests({
  'gem.any': () => usePlayer.getState().gems > 0,
  'gem.decor': () => Object.keys(flags()).some((k) => k.startsWith('decor.') && flags()[k]),
})
