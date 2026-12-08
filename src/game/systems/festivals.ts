import { FESTIVALS, festivalOn, type FestId } from '../../data/festivals'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { SCENES } from '../scenes/registry'
import { registerActions } from './actions'
import { playSfx } from './audio'
import { dateOf } from './calendar'
import { getFlag, registerTests, setFlag } from './conditions'
import { deNow } from './deCity'
import { earnGems } from './gems'
import { say } from './say'
import { spendTime } from './time'

/**
 * 1.53 seasonal festivals (data/festivals.ts). `festivalHere()` = the festival of the current country today (Oktoberfest
 * only in München). A toast greets you once per festival and year (`fest.hello.<id>.<year>`); the booth
 * (components/FestivalDecor.tsx) has a shop (`fest.shop`) and an activity (`fest.do`, once a day; the first time per
 * year gives diamonds: `fest.done.<id>.<year>`, `stats.festivals`).
 */

const FEST_GEMS = 8

export function festivalToday(country: 'vn' | 'de', day = useTime.getState().day): FestId | null {
  return festivalOn(dateOf(day), country)
}

export function festivalHere(): FestId | null {
  const scene = SCENES[useWorld.getState().scene]
  if (!scene) return null
  const f = festivalToday(scene.country)
  if (f === 'oktoberfest' && deNow() !== 'munich') return null
  return f
}

const yearOf = () => dateOf(useTime.getState().day).year

function greet() {
  const f = festivalHere()
  if (!f) return
  const key = `fest.hello.${f}.${yearOf()}`
  if (getFlag(key)) return
  setFlag(key, true)
  playSfx('bell')
  say(FESTIVALS[f].hello, 'good')
}

export function startFestivals() {
  let day = useTime.getState().day
  let scene = useWorld.getState().scene
  window.setTimeout(greet, 5000)
  const a = useTime.subscribe((s) => {
    if (s.day === day) return
    day = s.day
    window.setTimeout(greet, 3000)
  })
  const b = useWorld.subscribe((s) => {
    if (s.scene === scene) return
    scene = s.scene
    window.setTimeout(greet, 2500)
  })
  return () => {
    a()
    b()
  }
}

function festShop() {
  const f = festivalHere()
  if (!f) return false
  useUI.getState().openPanel({ type: 'shop', shopId: FESTIVALS[f].shop })
  return true
}

function festDo() {
  const f = festivalHere()
  if (!f) return false
  const def = FESTIVALS[f]
  const today = useTime.getState().day
  if (getFlag(`fest.day.${f}`) === today) {
    say({ vi: 'Hôm nay bạn đã tham gia rồi. Mai lại đến nhé!', en: 'You already joined in today.' }, 'info')
    return false
  }
  setFlag(`fest.day.${f}`, today)
  spendTime(30)
  playSfx('success')
  say(def.results[Math.floor(Math.random() * def.results.length)], 'good')
  const key = `fest.done.${f}.${yearOf()}`
  if (!getFlag(key)) {
    setFlag(key, true)
    setFlag('stats.festivals', Number(getFlag('stats.festivals') ?? 0) + 1)
    earnGems(FEST_GEMS, def.name.vi)
  }
  return true
}

registerActions({ 'fest.shop': festShop, 'fest.do': festDo })

registerTests({
  'fest.on': () => festivalHere() !== null,
})
