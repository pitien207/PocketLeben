import { CONFIG } from '../../data/config'
import { useMinigame } from '../../store/minigameStore'
import { usePlayer } from '../../store/playerStore'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import type { MinijobOutcome, MinijobShop } from '../minigames/Minijob'
import { registerActions } from './actions'
import { playSfx } from './audio'
import { bumpFlag, flagNumber, registerTests } from './conditions'
import { L, say } from './say'
import { spendTime } from './time'

/**
 * 1.53 side jobs in Germany (user: "bên Đức hiện chỉ có nhặt Pfand"): Lieferfix food delivery by bicycle (systems/grab.ts,
 * mode 'de') and the Minijob behind the counter of the Bäckerei (mornings) or the Späti / kiosk (afternoon to midnight) —
 * a German-language shift (minigames/Minijob.tsx). Ranks like the Vietnamese jobs: counts `job.<id>.count`.
 */

export type DeJob = 'liefer' | 'minijob'
const J = CONFIG.deJobs
const hour = () => useTime.getState().minutes / 60

export const deJobCount = (job: DeJob) => flagNumber(`job.${job}.count`)
export function deJobRank(job: DeJob) {
  const n = deJobCount(job)
  return n >= J.rankAt[1] ? 2 : n >= J.rankAt[0] ? 1 : 0
}
export const deRankMultiplier = (job: DeJob) => 1 + J.rankBonus[deJobRank(job)]

export function recordDeJob(job: DeJob) {
  const before = deJobRank(job)
  bumpFlag(`job.${job}.count`)
  bumpFlag('stats.jobsDe')
  if (deJobRank(job) > before) {
    playSfx('success')
    say(L('Lên hạng! +{p}% tiền công.', 'Rank up! +{p}% pay.'), 'good', { p: Math.round(J.rankBonus[deJobRank(job)] * 100) })
  }
}

export const minijobHours = (shop: MinijobShop) => (shop === 'baeckerei' ? J.minijob.bakeryHours : J.minijob.spaetiHours)
export const minijobOpen = (shop: MinijobShop) => hour() >= minijobHours(shop)[0] && hour() < minijobHours(shop)[1]

/** Euro for a shift: the hours worked at minimum wage, less for unhappy customers, more with the rank. */
export function minijobWage(o: MinijobOutcome) {
  const quality = 0.5 + 0.5 * (o.ok / Math.max(1, o.all))
  return Math.round(J.minijob.perHour * J.minijob.hours * o.fraction * quality * deRankMultiplier('minijob') * 100) / 100
}

function startMinijob(arg?: string) {
  const shop: MinijobShop = arg === 'spaeti' ? 'spaeti' : 'baeckerei'
  if (!minijobOpen(shop)) {
    const [a, b] = minijobHours(shop)
    say(L(shop === 'baeckerei' ? 'Ca Minijob ở tiệm bánh từ {a}h đến {b}h.' : 'Ca Minijob ở Späti từ {a}h đến {b}h.', 'Minijob shifts {a}–{b}.'), 'info', { a, b: b === 24 ? 0 : b })
    return false
  }
  useUI.getState().closePanel()
  useMinigame.getState().start({ kind: 'minijob', shop, rank: deJobRank('minijob') }, (r) => {
    const o: MinijobOutcome = { ok: r.correct, all: r.total, fraction: r.fraction ?? 1 }
    const pay = minijobWage(o)
    if (pay > 0) usePlayer.getState().addMoney(pay)
    spendTime(Math.round(J.minijob.hours * 60 * o.fraction))
    // speaking German all shift long: a little German XP
    usePlayer.getState().addGermanXp(Math.round(4 + 8 * (o.ok / Math.max(1, o.all)) * o.fraction))
    if (o.fraction >= 0.5) recordDeJob('minijob')
    bumpFlag('minijob.done')
    playSfx('coin')
    say(L('Hết ca Minijob: +{m} € ({ok}/{all} khách hài lòng).', 'Minijob done: +{m} €.'), 'good', { m: pay.toFixed(2).replace('.', ','), ok: o.ok, all: o.all })
  })
  return true
}

registerActions({
  'de.minijob': startMinijob,
})

registerTests({
  'de.minijobDone': () => flagNumber('minijob.done') > 0,
  'de.lieferDone': () => flagNumber('liefer.done') > 0,
})
