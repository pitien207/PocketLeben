import { CONFIG } from '../../data/config'
import { TRADES, tradeById, type TradeId } from '../../data/trades'
import { useMinigame } from '../../store/minigameStore'
import { usePlayer } from '../../store/playerStore'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { SCENES } from '../scenes/registry'
import { registerActions } from './actions'
import { playSfx } from './audio'
import { bumpFlag, flagNumber, getFlag, registerTests, setFlag } from './conditions'
import { pay } from './effects'
import { L, say } from './say'
import { spendTime } from './time'

/**
 * 1.53 optional Ausbildungen next to the main story (user: "Ausbildung đầu bếp, điện, Fachinformatiker"):
 *   1. `ausb.go <trade>` the first time = Bewerbung (letter `ausbBewerbung`) → flag `trade.<id>` = day (Azubi)
 *   2. then every visit = a shift (minigames/Trades.tsx), once per day per trade (`trade.<id>.day`), counts
 *      `trade.<id>.count` when ≥ shiftPass right; pay by rank
 *   3. after `shiftsForExam` counted shifts: the exam (fee `examFee`, pass `examPass`) → `trade.<id>.done` = Geselle,
 *      shifts now pay `gesellePay`.
 * Aggregate flags for the side quest `ausbildungPlus`: `trade.enrolled`, `trade.shifts` (all trades), `trade.geselle`.
 */

const C = CONFIG.trades
const today = () => useTime.getState().day
const hour = () => useTime.getState().minutes / 60

export const tradeEnrolled = (id: TradeId) => getFlag(`trade.${id}`) !== undefined
export const tradeDone = (id: TradeId) => !!getFlag(`trade.${id}.done`)
export const tradeCount = (id: TradeId) => flagNumber(`trade.${id}.count`)
export const tradeRank = (id: TradeId) => (tradeCount(id) >= C.rankAt[1] ? 2 : tradeCount(id) >= C.rankAt[0] ? 1 : 0)
export const tradeExamReady = (id: TradeId) => tradeEnrolled(id) && !tradeDone(id) && tradeCount(id) >= C.shiftsForExam
export const tradeShiftPay = (id: TradeId) => (tradeDone(id) ? C.gesellePay : C.pay[tradeRank(id)])
export const tradeWorkedToday = (id: TradeId) => getFlag(`trade.${id}.day`) === today()
export const tradeOpen = () => hour() >= C.hours[0] && hour() < C.hours[1]

const inGermany = () => SCENES[useWorld.getState().scene]?.country === 'de'

function apply(id: TradeId) {
  const def = tradeById(id)!
  useMinigame.getState().start({ kind: 'letter', set: 'ausbBewerbung' }, (r) => {
    spendTime(40)
    if (!r.passed) {
      say(L('Thư xin học nghề còn nhiều lỗi — sửa rồi gửi lại nhé.', 'Too many mistakes in the application — try again.'), 'bad')
      return
    }
    setFlag(`trade.${id}`, today())
    setFlag('trade.enrolled', true)
    usePlayer.getState().addGermanXp(8)
    playSfx('success')
    say(L('Được nhận! Bạn là Azubi {job}. Ca đầu tiên bắt đầu khi nào bạn sẵn sàng.', 'Accepted! You are now an apprentice {job}.'), 'good', { job: def.de })
  })
}

function shift(id: TradeId) {
  const def = tradeById(id)!
  useMinigame.getState().start({ kind: 'trade', trade: id, rank: tradeRank(id), exam: false }, (r) => {
    setFlag(`trade.${id}.day`, today())
    spendTime(C.shiftMinutes)
    const counts = r.score >= C.shiftPass
    const wage = Math.round(tradeShiftPay(id) * (0.5 + 0.5 * r.score))
    usePlayer.getState().addMoney(wage)
    usePlayer.getState().addGermanXp(Math.round(3 + 5 * r.score))
    playSfx('coin')
    if (counts) {
      bumpFlag(`trade.${id}.count`)
      bumpFlag('trade.shifts')
    }
    const left = C.shiftsForExam - tradeCount(id)
    say(
      counts
        ? tradeDone(id)
          ? L('Hết ca {job}: +{m} €.', 'Shift done: +{m} €.')
          : left > 0
            ? L('Hết ca {job}: +{m} €. Còn {n} ca nữa là được thi.', 'Shift done: +{m} €. {n} more before the exam.')
            : L('Hết ca: +{m} €. Bạn đủ điều kiện thi {exam} rồi!', 'Shift done: +{m} €. You may take the exam now!')
        : L('Ca hôm nay chưa đạt (+{m} €), không tính vào số ca học nghề.', 'Not good enough today (+{m} €) — this shift does not count.'),
      counts ? 'good' : 'bad',
      { job: def.de, m: wage, n: Math.max(0, left), exam: def.exam },
    )
  })
}

function exam(id: TradeId) {
  const def = tradeById(id)!
  if (!pay(C.examFee)) return false
  useMinigame.getState().start({ kind: 'trade', trade: id, rank: 2, exam: true }, (r) => {
    spendTime(C.shiftMinutes)
    if (r.score >= C.examPass) {
      setFlag(`trade.${id}.done`, today())
      setFlag('trade.geselle', true)
      bumpFlag('stats.tradesDone')
      usePlayer.getState().addGermanXp(20)
      playSfx('success')
      say(L('Đậu {exam}! Bạn đã là {job} có bằng. Lương mỗi ca giờ là {m} €.', 'You passed! Shifts now pay {m} €.'), 'good', { exam: def.exam, job: def.de, m: C.gesellePay })
    } else {
      say(L('Trượt {exam} rồi. Làm thêm vài ca rồi thi lại nhé (lệ phí {fee} €).', 'Failed the exam. Work a few more shifts and retry (fee {fee} €).'), 'bad', { exam: def.exam, fee: C.examFee })
    }
  })
  return true
}

/** One button at the workplace: apply, work a shift, or take the exam. */
function go(arg?: string) {
  const def = arg ? tradeById(arg) : undefined
  if (!def || !inGermany()) return false
  if (!getFlag('de.anmeldung')) {
    say(L('Muốn học nghề phải đăng ký cư trú (Anmeldung) trước đã.', 'Register your address (Anmeldung) first.'), 'info')
    return false
  }
  if (!tradeOpen()) {
    say(L('Xưởng / bếp làm việc từ {a}h đến {b}h.', 'Open {a}–{b}.'), 'info', { a: C.hours[0], b: C.hours[1] })
    return false
  }
  useUI.getState().closePanel()
  if (!tradeEnrolled(def.id)) {
    apply(def.id)
    return true
  }
  if (tradeExamReady(def.id)) return exam(def.id)
  if (tradeWorkedToday(def.id) && CONFIG.vnJobs.oncePerDay) {
    say(L('Hôm nay bạn đã làm ca này rồi, mai quay lại nhé.', 'You already worked this shift today.'), 'info')
    return false
  }
  shift(def.id)
  return true
}

registerActions({ 'ausb.go': go })

registerTests({
  'trade.any': () => TRADES.some((t) => tradeEnrolled(t.id)),
  'trade.geselle': () => TRADES.some((t) => tradeDone(t.id)),
})
