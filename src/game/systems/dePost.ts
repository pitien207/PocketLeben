import type { Localized } from '../../i18n/localized'
import { formatMoney } from '../../i18n/format'
import { useFlags } from '../../store/flagsStore'
import { useMinigame } from '../../store/minigameStore'
import { usePlayer } from '../../store/playerStore'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { SCENES } from '../scenes/registry'
import { registerActions } from './actions'
import { playSfx } from './audio'
import { getFlag, registerTests, setFlag } from './conditions'
import { L, say } from './say'
import { spendTime } from './time'

/**
 * 1.53 German post (user: "giấy tờ Đức thành mini-game"). Letters arrive in the mailbox of your WG / own flat
 * (spot `wg-post` → panel `post` = ui/PostPanel.tsx) a few game days after a story step:
 *   amt     Bürgeramt: the Wohnungsgeberbestätigung is missing    (de.anmeldung + 2)  clause hunt `amtBrief`
 *   gez     Rundfunkbeitrag while in the WG: Lena already pays     (de.wg / anmeldung + 5) letter `gezWg`
 *   gezFlat Rundfunkbeitrag for the own flat: pay 55,08 €           (de.ownFlat + 3)    clause hunt `gezBescheid`
 *   gym     FitFabrik trial month: cancel within 7 days or pay      (de.bank + 6)       letter `kuendigung`
 *   steuer  Steuererklärung via ELSTER: refund by correct fields     (de.anmeldung + 35) form `steuer`
 * The Mietvertrag (clause hunt `mietvertrag`) is read in career.ts rentFlat before you sign.
 * Flags: `post.<id>` = arrival day, `post.<id>.done` = day handled, `post.<id>.late` = deadline missed.
 */

export type PostId = 'amt' | 'gez' | 'gezFlat' | 'gym' | 'steuer'

export interface PostDef {
  id: PostId
  from: string
  title: Localized
  blurb: Localized
  /** Days to act; missing = no deadline. */
  deadline?: number
}

export const POST: PostDef[] = [
  {
    id: 'amt',
    from: 'Bürgeramt',
    title: L('Anhörung: hồ sơ đăng ký cư trú', 'Hearing: your registration'),
    blurb: L('Thư màu vàng nhạt có dấu đỏ. Hình như thiếu giấy gì đó…', 'A pale yellow letter with a red stamp. Something is missing…'),
  },
  {
    id: 'gez',
    from: 'ARD ZDF Deutschlandradio Beitragsservice',
    title: L('Rundfunkbeitrag: 18,36 € mỗi tháng?', 'Broadcasting fee: €18.36 a month?'),
    blurb: L('Họ đòi bạn đóng phí phát thanh. Lena bảo: "WG mình đóng rồi mà!"', 'They want the broadcasting fee. Lena says: “Our WG already pays!”'),
  },
  {
    id: 'gezFlat',
    from: 'ARD ZDF Deutschlandradio Beitragsservice',
    title: L('Rundfunkbeitrag cho căn hộ riêng', 'Broadcasting fee for your own flat'),
    blurb: L('Căn hộ riêng thì phải tự đóng. Đọc kỹ để chuyển khoản đúng.', 'Your own flat pays its own fee. Read it to pay right.'),
  },
  {
    id: 'gym',
    from: 'FitFabrik GmbH',
    title: L('Tháng tập thử sắp hết', 'Your trial month ends soon'),
    blurb: L(
      'Hôm mở tài khoản bạn ký tập thử miễn phí. Không hủy bằng thư thì tự gia hạn 24 tháng × 29,90 €!',
      'You signed a free trial when you opened your account. Without a written cancellation it renews for 24 months × €29.90!',
    ),
    deadline: 7,
  },
  {
    id: 'steuer',
    from: 'Finanzamt',
    title: L('Lohnsteuerbescheinigung — khai thuế', 'Wage tax certificate — file your taxes'),
    blurb: L('Người Việt ở Đức hay quên khai thuế. Khai thì thường được trả lại vài trăm euro!', 'Many forget to file. Filing often brings back a few hundred euros!'),
  },
]

export const postById = (id: string) => POST.find((p) => p.id === id)

const today = () => useTime.getState().day
const dayFlag = (k: string): number | null => {
  const v = getFlag(k)
  return typeof v === 'number' ? v : null
}
const plus = (k: string, n: number) => {
  const d = dayFlag(k)
  return d === null ? null : d + n
}

/** The day a letter arrives (null = not yet due). */
function arrival(id: PostId): number | null {
  switch (id) {
    case 'amt':
      return plus('de.anmeldung', 2)
    case 'gez': {
      if (getFlag('de.ownFlat')) return null
      const wg = dayFlag('de.wg')
      const amt = dayFlag('de.anmeldung')
      return wg === null || amt === null ? null : Math.max(wg, amt) + 5
    }
    case 'gezFlat':
      return plus('de.ownFlat', 3)
    case 'gym':
      return plus('de.bank', 6)
    case 'steuer':
      return plus('de.anmeldung', 35)
  }
}

export const postArrived = (id: PostId) => dayFlag(`post.${id}`) !== null
export const postDone = (id: PostId) => !!getFlag(`post.${id}.done`)
export const postLate = (id: PostId) => !!getFlag(`post.${id}.late`)
/** Last day to act on a letter with a deadline. */
export function postDue(id: PostId): number | null {
  const def = postById(id)
  const at = dayFlag(`post.${id}`)
  return def?.deadline && at !== null ? at + def.deadline : null
}
export const openLetters = () => POST.filter((p) => postArrived(p.id) && !postDone(p.id) && !postLate(p.id))
export const unreadPost = () => POST.filter((p) => postArrived(p.id) && !getFlag(`post.${p.id}.read`) && !postDone(p.id)).length

const inGermany = () => SCENES[useWorld.getState().scene]?.country === 'de'
const euro = (n: number) => formatMoney(n, 'EUR')

/** Take what you can of a German bill (money is in euros while you are in Germany). */
function charge(eur: number) {
  const p = usePlayer.getState()
  const take = p.currency === 'EUR' ? Math.min(p.money, eur) : 0
  if (take > 0) p.addMoney(-take)
  return take
}

/** Deliver due letters and handle missed deadlines (on a new day and at start). */
export function checkPost(quiet = false) {
  if (!getFlag('de.arrived')) return
  const d = today()
  let fresh = 0
  for (const p of POST) {
    if (postArrived(p.id)) continue
    const at = arrival(p.id)
    if (at === null || at > d) continue
    setFlag(`post.${p.id}`, d)
    fresh++
  }
  if (fresh && !quiet) say(L('Có thư mới trong hộp thư ở nhà! (Briefkasten)', 'New letters in your mailbox at home!'), 'info')
  // FitFabrik: the deadline passed → they renewed the contract and take three months at once.
  const due = postDue('gym')
  if (due !== null && d > due && !postDone('gym') && !postLate('gym')) {
    setFlag('post.gym.late', d)
    const took = charge(89.7)
    say(L('FitFabrik đã tự gia hạn hợp đồng và trừ {amount} — giá mà viết Kündigung đúng hạn!', 'FitFabrik renewed and took {amount} — if only you had cancelled in time!'), 'bad', {
      amount: euro(took || 89.7),
    })
  }
}

let lastDay = -1
export function startPost() {
  lastDay = useTime.getState().day
  checkPost(true)
  return useTime.subscribe((s) => {
    if (s.day === lastDay) return
    lastDay = s.day
    window.setTimeout(() => checkPost(), 2500)
  })
}

function finish(id: PostId) {
  setFlag(`post.${id}.done`, today())
  spendTime(30)
}

/** Read and handle one letter (a mini-game). */
function openLetter(id: string | undefined) {
  const def = id ? postById(id) : undefined
  if (!def || !postArrived(def.id) || postDone(def.id) || postLate(def.id)) return false
  if (!inGermany()) return false
  setFlag(`post.${def.id}.read`, true)
  useUI.getState().closePanel()
  const mg = useMinigame.getState()
  const xp = (n: number) => usePlayer.getState().addGermanXp(n)
  switch (def.id) {
    case 'amt':
      mg.start({ kind: 'clauses', doc: 'amtBrief' }, (r) => {
        finish('amt')
        if (r.passed) {
          xp(6)
          say(L('Bạn nhờ Lena (chủ nhà chính) ký Wohnungsgeberbestätigung rồi gửi online. Xong!', 'Lena signs the landlord confirmation, you send it online. Done!'), 'good')
        } else {
          const took = charge(35)
          say(L('Hiểu sai thư, nộp trễ — Bürgeramt phạt cảnh cáo {amount}.', 'You misread it and were late — a {amount} warning fine.'), 'bad', { amount: euro(took || 35) })
        }
      })
      return true
    case 'gez':
      mg.start({ kind: 'letter', set: 'gezWg' }, (r) => {
        finish('gez')
        if (r.passed) {
          xp(8)
          say(L('Beitragsservice xác nhận: WG đã đóng, bạn không phải đóng thêm.', 'Confirmed: the WG already pays, you owe nothing.'), 'good')
        } else {
          const took = charge(55.08)
          say(L('Thư không rõ ràng, họ tự lập hồ sơ cho bạn — mất {amount} một quý.', 'Unclear letter — they registered you anyway: {amount} for a quarter.'), 'bad', { amount: euro(took || 55.08) })
        }
      })
      return true
    case 'gezFlat':
      mg.start({ kind: 'clauses', doc: 'gezBescheid' }, (r) => {
        finish('gezFlat')
        const fee = r.passed ? 55.08 : 63.08
        const took = charge(fee)
        if (r.passed) {
          xp(5)
          say(L('Chuyển khoản đúng mã số, đúng hạn: {amount}.', 'Paid on time with the right number: {amount}.'), 'good', { amount: euro(took || fee) })
        } else {
          say(L('Quên ghi mã số, tiền bị trả về — đóng lại kèm phí nhắc nợ 8 €: {amount}.', 'No number on the transfer — paid again with an 8 € reminder fee: {amount}.'), 'bad', {
            amount: euro(took || fee),
          })
        }
      })
      return true
    case 'gym':
      mg.start({ kind: 'letter', set: 'kuendigung' }, (r) => {
        if (r.passed) {
          finish('gym')
          xp(8)
          say(L('FitFabrik xác nhận hủy bằng văn bản. Không mất đồng nào!', 'FitFabrik confirmed the cancellation in writing. Not a cent lost!'), 'good')
        } else {
          spendTime(20)
          say(L('Thư Kündigung chưa đạt — họ có thể từ chối. Viết lại trước hạn nhé!', 'The cancellation is not valid yet — write it again before the deadline!'), 'bad')
        }
      })
      return true
    case 'steuer':
      mg.start({ kind: 'deForm', form: 'steuer' }, (r) => {
        finish('steuer')
        const refund = r.score >= 0.5 ? Math.round(412 * r.score) : 0
        if (refund > 0) {
          usePlayer.getState().addMoney(refund)
          playSfx('coin')
          xp(10)
          say(L('Steuerbescheid: Finanzamt trả lại {amount}!', 'Tax assessment: the Finanzamt refunds {amount}!'), 'good', { amount: euro(refund) })
        } else {
          say(L('Tờ khai sai nhiều quá, Finanzamt gửi thư hỏi lại — không được hoàn thuế năm nay.', 'Too many errors — no refund this year.'), 'bad')
        }
      })
      return true
  }
}

registerActions({
  'post.open': () => {
    checkPost(true)
    useUI.getState().openPanel({ type: 'post' })
    return true
  },
  'post.read': (arg) => openLetter(arg),
})

registerTests({
  'post.any': () => POST.some((p) => postArrived(p.id)),
  'post.open': () => openLetters().length > 0,
  'post.allDone': () => POST.filter((p) => postArrived(p.id)).every((p) => postDone(p.id) || postLate(p.id)),
})

/** Dev / tests. */
export const postDebug = { POST, arrival, checkPost, openLetters, useFlags }
