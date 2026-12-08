import { useEffect, useMemo, useRef, useState } from 'react'
import { CONFIG } from '../../data/config'
import { Icon3d } from '../../ui/Icon3d'
import { playSfx } from '../systems/audio'
import { burst, Reaction } from './juice'

/**
 * 1.53 Minijob in Germany (systems/deJobs.ts): a shift behind the counter of the Bäckerei or the Späti — in German.
 * Each customer orders in a German sentence ("Zwei Brezeln und einen Kaffee, bitte."): tap the right things onto the
 * tray, then listen to the price IN WORDS ("Das macht drei Euro zwanzig"), take the note and pick the right change.
 * Now and then they ask something ("Kann ich mit Karte zahlen?") — pick the right answer. Rank 0 shows a Vietnamese
 * help line under every German sentence; from rank 1 it stays hidden until you tap "Dịch".
 */

export type MinijobShop = 'baeckerei' | 'spaeti'
export interface MinijobOutcome {
  /** Customers served without a mistake. */
  ok: number
  all: number
  /** Share of the shift worked (1 unless you walked out). */
  fraction: number
}

const M = CONFIG.deJobs.minijob
const pick = <V,>(list: V[]) => list[Math.floor(Math.random() * list.length)]
const shuffle = <V,>(list: V[]) => [...list].sort(() => Math.random() - 0.5)
const euro = (cents: number) => `${(cents / 100).toFixed(2).replace('.', ',')} €`

interface Good {
  id: string
  /** Accusative with "ein/eine/einen" for one. */
  one: string
  /** Plural noun after a number. */
  many: string
  vi: string
  cents: number
  icon: string
}
const GOODS: Record<MinijobShop, Good[]> = {
  baeckerei: [
    { id: 'brezel', one: 'eine Brezel', many: 'Brezeln', vi: 'bánh xoắn', cents: 90, icon: 'pretzel' },
    { id: 'broetchen', one: 'ein Brötchen', many: 'Brötchen', vi: 'bánh mì tròn', cents: 45, icon: 'bread' },
    { id: 'baguette', one: 'ein Baguette', many: 'Baguettes', vi: 'bánh mì dài', cents: 190, icon: 'baguette-bread' },
    { id: 'keks', one: 'einen Keks', many: 'Kekse', vi: 'bánh quy', cents: 80, icon: 'cookie' },
    { id: 'toertchen', one: 'ein Törtchen', many: 'Törtchen', vi: 'bánh kem nhỏ', cents: 250, icon: 'shortcake' },
    { id: 'kaffee', one: 'einen Kaffee', many: 'Kaffee', vi: 'cà phê', cents: 220, icon: 'hot-beverage' },
    { id: 'sandwich', one: 'ein Sandwich', many: 'Sandwiches', vi: 'bánh kẹp', cents: 320, icon: 'sandwich' },
    { id: 'kakao', one: 'einen Kakao', many: 'Kakao', vi: 'ca cao nóng', cents: 240, icon: 'glass-of-milk' },
  ],
  spaeti: [
    { id: 'bier', one: 'ein Bier', many: 'Bier', vi: 'bia', cents: 150, icon: 'beer-mug' },
    { id: 'limo', one: 'eine Limo', many: 'Limos', vi: 'nước chanh có ga', cents: 180, icon: 'cup-with-straw' },
    { id: 'wasser', one: 'ein Wasser', many: 'Wasser', vi: 'nước lọc', cents: 100, icon: 'tumbler-glass' },
    { id: 'riegel', one: 'einen Schokoriegel', many: 'Schokoriegel', vi: 'thanh sô-cô-la', cents: 120, icon: 'chocolate-bar' },
    { id: 'lolli', one: 'einen Lolli', many: 'Lollis', vi: 'kẹo mút', cents: 50, icon: 'candy' },
    { id: 'chips', one: 'eine Tüte Chips', many: 'Tüten Chips', vi: 'gói khoai tây chiên', cents: 210, icon: 'popcorn' },
    { id: 'eis', one: 'ein Eis', many: 'Eis', vi: 'kem', cents: 160, icon: 'soft-ice-cream' },
    { id: 'kaffee', one: 'einen Kaffee', many: 'Kaffee', vi: 'cà phê', cents: 180, icon: 'hot-beverage' },
  ],
}
const NUM = ['', 'ein', 'zwei', 'drei']
const NUM_VI = ['', 'một', 'hai', 'ba']
const OPENERS = [
  ['', ''],
  ['Ich hätte gern ', 'Cho tôi '],
  ['Ich nehme ', 'Tôi lấy '],
  ['Für mich ', 'Cho tôi '],
]

/** German words for 0–99. */
function words(n: number): string {
  const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
  const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']
  if (n < 20) return ONES[n]
  const u = n % 10
  const t = TENS[Math.floor(n / 10)]
  return u ? `${u === 1 ? 'ein' : ONES[u]}und${t}` : t
}
/** "drei Euro zwanzig", "ein Euro", "neunzig Cent". */
export function euroWords(cents: number): string {
  const e = Math.floor(cents / 100)
  const c = cents % 100
  if (e === 0) return `${words(c)} Cent`
  const head = `${e === 1 ? 'ein' : words(e)} Euro`
  return c ? `${head} ${words(c)}` : head
}

const QUESTIONS: Record<MinijobShop, { q: string; vi: string; right: string; wrong: string[] }[]> = {
  baeckerei: [
    { q: 'Ist das Brot von heute?', vi: 'Bánh mì này của hôm nay à?', right: 'Ja, heute früh gebacken.', wrong: ['Nein, ich habe Hunger.', 'Bis 22 Uhr.'] },
    { q: 'Kann ich mit Karte zahlen?', vi: 'Tôi trả bằng thẻ được không?', right: 'Ja, natürlich.', wrong: ['Ja, zwei Brezeln.', 'Das Brot ist frisch.'] },
    { q: 'Zum Mitnehmen oder hier essen?', vi: '(Bạn hỏi khách) Mang đi hay ăn ở đây? — khách: "Zum Mitnehmen." Bạn đáp:', right: 'Gern, ich packe es ein.', wrong: ['Guten Appetit hier!', 'Wir haben geschlossen.'] },
    { q: 'Haben Sie auch etwas ohne Zucker?', vi: 'Có món nào không đường không?', right: 'Ja, die Vollkornbrötchen.', wrong: ['Ja, die Törtchen.', 'Nein, danke.'] },
  ],
  spaeti: [
    { q: 'Wie lange haben Sie heute offen?', vi: 'Hôm nay mở cửa đến mấy giờ?', right: 'Bis Mitternacht.', wrong: ['Seit drei Jahren.', 'Zwei Euro.'] },
    { q: 'Kann ich mit Karte zahlen?', vi: 'Tôi trả bằng thẻ được không?', right: 'Leider nur bar, tut mir leid.', wrong: ['Ja, eine Tüte Chips.', 'Das Bier ist kalt.'] },
    { q: 'Ist das Bier kalt?', vi: 'Bia có lạnh không?', right: 'Ja, direkt aus dem Kühlschrank.', wrong: ['Nein, es ist Montag.', 'Bis Mitternacht.'] },
    { q: 'Haben Sie eine Tüte für mich?', vi: 'Cho tôi xin cái túi được không?', right: 'Ja, die Tüte kostet zwanzig Cent.', wrong: ['Nein, ich bin Student.', 'Ja, ein Lolli.'] },
  ],
}

interface Customer {
  order: { good: Good; n: number }[]
  sentence: string
  vi: string
  total: number
  paid: number
  options: number[]
  question: (typeof QUESTIONS)['spaeti'][number] | null
  answers: string[]
  face: string
}
const FACES = ['smiling-face-with-smiling-eyes', 'slightly-smiling-face', 'grinning-face-with-big-eyes', 'hugging-face', 'face-savoring-food']

function makeCustomer(shop: MinijobShop, rank: number): Customer {
  const goods = shuffle(GOODS[shop]).slice(0, rank >= 2 ? pick([2, 3]) : rank >= 1 ? pick([1, 2, 2]) : pick([1, 2]))
  const order = goods.map((good) => ({ good, n: rank === 0 ? pick([1, 1, 2]) : pick([1, 2, 3]) }))
  const parts = order.map((o) => (o.n === 1 ? o.good.one : `${NUM[o.n]} ${o.good.many}`))
  const partsVi = order.map((o) => `${NUM_VI[o.n]} ${o.good.vi}`)
  const join = (p: string[], and: string) => (p.length > 1 ? `${p.slice(0, -1).join(', ')} ${and} ${p[p.length - 1]}` : p[0])
  const [open, openVi] = pick(OPENERS)
  let sentence = `${open}${join(parts, 'und')}, bitte.`
  sentence = sentence[0].toUpperCase() + sentence.slice(1)
  const vi = `${openVi}${join(partsVi, 'và')} nhé.`
  const total = order.reduce((a, o) => a + o.good.cents * o.n, 0)
  const note = [500, 1000, 2000, 5000].find((x) => x > total) ?? 5000
  const paid = note
  const change = paid - total
  const wrongs = new Set<number>()
  for (const d of shuffle([10, 50, 100, -10, -50, -100, 200])) if (change + d > 0 && wrongs.size < 2) wrongs.add(change + d)
  const question = Math.random() < (rank >= 1 ? 0.45 : 0.3) ? pick(QUESTIONS[shop]) : null
  return { order, sentence, vi, total, paid, options: shuffle([change, ...wrongs]), question, answers: question ? shuffle([question.right, ...question.wrong]) : [], face: pick(FACES) }
}

type Phase = 'order' | 'pay' | 'ask' | 'next'

export function MinijobGame({ shop, rank, onDone }: { shop: MinijobShop; rank: number; onDone: (o: MinijobOutcome) => void }) {
  const [cust, setCust] = useState(() => makeCustomer(shop, rank))
  const [phase, setPhase] = useState<Phase>('order')
  const [tray, setTray] = useState<Record<string, number>>({})
  const [stats, setStats] = useState({ ok: 0, all: 0 })
  const [mistake, setMistake] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [showVi, setShowVi] = useState(rank === 0)
  const [left, setLeft] = useState(M.seconds)
  const [summary, setSummary] = useState<MinijobOutcome | null>(null)
  const [react, setReact] = useState<{ key: number; icon: string } | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const goods = GOODS[shop]
  const title = shop === 'baeckerei' ? 'Bäckerei' : 'Späti'

  useEffect(() => {
    if (summary) return
    const id = window.setInterval(() => setLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearInterval(id)
  }, [summary])
  useEffect(() => {
    if (left === 0 && !summary && phase === 'order') setSummary({ ok: stats.ok, all: Math.max(1, stats.all), fraction: 1 })
  }, [left, summary, phase, stats])

  const trayCount = useMemo(() => Object.values(tray).reduce((a, b) => a + b, 0), [tray])
  const add = (id: string, d: number) => {
    playSfx('click')
    setTray((t) => ({ ...t, [id]: Math.max(0, Math.min(5, (t[id] ?? 0) + d)) }))
  }

  const finishCustomer = (bad: boolean) => {
    const good = !(mistake || bad)
    setStats((s) => ({ ok: s.ok + (good ? 1 : 0), all: s.all + 1 }))
    if (good) {
      playSfx('coin')
      if (root.current) burst(root.current, 'coins')
      setReact({ key: Date.now(), icon: 'smiling-face-with-heart-eyes' })
      setNote(pick(['Danke schön, schönen Tag noch!', 'Vielen Dank, tschüss!', 'Super, danke!']))
    } else {
      setReact({ key: Date.now(), icon: 'pouting-face' })
      setNote(pick(['Hmm… na gut. Tschüss.', 'Das war nicht ganz richtig…']))
    }
    setPhase('next')
  }

  const checkOrder = () => {
    const want = Object.fromEntries(cust.order.map((o) => [o.good.id, o.n]))
    const ok = goods.every((g) => (tray[g.id] ?? 0) === (want[g.id] ?? 0))
    if (!ok) {
      playSfx('wrong')
      setMistake(true)
      setNote(`Nein, ich wollte: ${cust.order.map((o) => (o.n === 1 ? o.good.one : `${NUM[o.n]} ${o.good.many}`)).join(', ')}.`)
      setTray(want)
    } else {
      playSfx('right')
      setNote(null)
    }
    setPhase('pay')
  }

  const giveChange = (c: number) => {
    const right = c === cust.paid - cust.total
    if (!right) {
      playSfx('wrong')
      setMistake(true)
      setNote(`Moment… das stimmt nicht. Ich bekomme ${euro(cust.paid - cust.total)} zurück.`)
    } else playSfx('till')
    if (cust.question) setPhase('ask')
    else finishCustomer(!right)
  }

  const answer = (a: string) => {
    const right = a === cust.question?.right
    if (!right) {
      playSfx('wrong')
      setMistake(true)
    }
    finishCustomer(!right)
  }

  const next = () => {
    if (left === 0) {
      setSummary({ ok: stats.ok, all: Math.max(1, stats.all), fraction: 1 })
      return
    }
    setCust(makeCustomer(shop, rank))
    setTray({})
    setMistake(false)
    setNote(null)
    setShowVi(rank === 0)
    setPhase('order')
  }

  const quit = () => setSummary({ ok: stats.ok, all: Math.max(1, stats.all), fraction: Math.max(0, Math.min(1, (M.seconds - left) / M.seconds)) })

  const bubble = phase === 'order' ? cust.sentence : phase === 'pay' ? `Das macht ${euroWords(cust.total)}. Hier sind ${euroWords(cust.paid)}.` : phase === 'ask' ? cust.question!.q : note ?? ''
  const bubbleVi = phase === 'order' ? cust.vi : phase === 'pay' ? `Tổng ${euro(cust.total)}. Khách đưa ${euro(cust.paid)}.` : phase === 'ask' ? cust.question!.vi : ''

  return (
    <div ref={root} className="pointer-events-auto absolute inset-0 z-40 flex justify-center bg-[#4a3226]/60 select-none" style={{ touchAction: 'manipulation' }} data-testid="mj-game">
      <section className={`relative flex h-full w-full max-w-md flex-col overflow-hidden text-ink sx-safe land:grid land:max-w-[64rem] land:grid-cols-2 land:grid-rows-[auto_minmax(0,1fr)] ${shop === 'baeckerei' ? 'bg-[#fbf1df]' : 'bg-[#e9eef6]'}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="flex items-center gap-2 border-b-2 border-outline/20 px-3 py-2 land:col-span-2">
          <Icon3d name={shop === 'baeckerei' ? 'bread' : 'convenience-store'} className="h-8 w-8" />
          <span className="font-display text-lg font-extrabold">Minijob · {title}</span>
          <span className="ml-auto rounded-full bg-ink/80 px-2.5 py-0.5 font-display text-sm font-extrabold text-white tabular-nums" data-testid="mj-time">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
          <span className="rounded-full bg-jade px-2.5 py-0.5 text-sm font-black text-white" data-testid="mj-score">
            {stats.ok}/{stats.all}
          </span>
          <button type="button" onClick={quit} data-testid="mj-quit" className="rounded-full border-2 border-outline/40 bg-white px-2.5 py-0.5 text-xs font-black">
            Nghỉ ca
          </button>
        </header>

        {/* The customer and what they say */}
        <div className="flex items-start gap-3 p-3 land:row-start-2">
          <div className="relative shrink-0">
            <Icon3d name={cust.face} className="h-16 w-16 short:h-12 short:w-12" />
            {react && <Reaction key={react.key} text={react.icon} className="-top-2 right-0" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="rounded-2xl rounded-tl-sm border-2 border-outline bg-white px-3 py-2 text-[15px] leading-snug font-extrabold short:text-[13px]" data-testid="mj-bubble">
              {bubble}
            </p>
            {bubbleVi && (showVi ? <p className="mt-1 px-1 text-[12px] font-bold text-ink/55">{bubbleVi}</p> : (
              <button type="button" onClick={() => setShowVi(true)} className="mt-1 px-1 text-[12px] font-extrabold text-jade underline">
                Dịch
              </button>
            ))}
            {phase === 'order' && note && <p className="mt-1 text-[12px] font-bold text-lacquer">{note}</p>}
          </div>
        </div>

        {/* The work area */}
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto ui-scroll p-3 pt-0 land:row-start-2 land:pt-3">
          {phase === 'order' && (
            <>
              <div className="grid grid-cols-4 gap-1.5 short:gap-1">
                {goods.map((g) => (
                  <button key={g.id} type="button" data-testid={`mj-good-${g.id}`} onClick={() => add(g.id, 1)} className="relative flex flex-col items-center rounded-2xl border-2 border-outline/30 bg-white p-1.5 active:scale-95 short:p-1">
                    <Icon3d name={g.icon} className="h-10 w-10 short:h-8 short:w-8" />
                    <span className="text-[11px] leading-tight font-extrabold">{g.one.replace(/^(ein|eine|einen) /, '')}</span>
                    <span className="text-[10px] font-bold text-ink/50">{euro(g.cents)}</span>
                    {(tray[g.id] ?? 0) > 0 && <span className="absolute -top-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full bg-lacquer text-xs font-black text-white">{tray[g.id]}</span>}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5" data-testid="mj-tray">
                {goods
                  .filter((g) => tray[g.id])
                  .map((g) => (
                    <button key={g.id} type="button" onClick={() => add(g.id, -1)} className="flex items-center gap-1 rounded-full border-2 border-outline/30 bg-white/80 px-2 py-0.5 text-xs font-black">
                      <Icon3d name={g.icon} className="h-4 w-4" /> {tray[g.id]} ✕
                    </button>
                  ))}
                <button type="button" data-testid="mj-done" disabled={trayCount === 0} onClick={checkOrder} className="ml-auto rounded-xl btn-jade px-4 py-1.5 font-display text-base font-extrabold disabled:opacity-50">
                  Fertig!
                </button>
              </div>
            </>
          )}
          {phase === 'pay' && (
            <>
              {note && <p className="text-[13px] font-bold text-lacquer">{note}</p>}
              <p className="text-[13px] font-extrabold text-ink/70">Thối lại cho khách bao nhiêu?</p>
              <div className="grid grid-cols-3 gap-2">
                {cust.options.map((c) => (
                  <button key={c} type="button" data-testid={`mj-change-${c}`} onClick={() => giveChange(c)} className="rounded-2xl btn-paper py-3 font-display text-lg font-extrabold">
                    {euro(c)}
                  </button>
                ))}
              </div>
            </>
          )}
          {phase === 'ask' && cust.question && (
            <div className="grid gap-2">
              {note && <p className="text-[13px] font-bold text-lacquer">{note}</p>}
              {cust.answers.map((a) => (
                <button key={a} type="button" data-testid={a === cust.question!.right ? 'mj-answer-right' : 'mj-answer'} onClick={() => answer(a)} className="rounded-2xl btn-paper px-3 py-2 text-left text-[14px] font-extrabold">
                  {a}
                </button>
              ))}
            </div>
          )}
          {phase === 'next' && (
            <button type="button" data-testid="mj-next" onClick={next} className="mx-auto mt-2 rounded-xl btn-lacquer px-6 py-2 font-display text-lg font-extrabold">
              {left === 0 ? 'Hết ca' : 'Der Nächste, bitte!'}
            </button>
          )}
        </div>

        {summary && (
          <div className="absolute inset-0 z-10 grid place-items-center bg-ink/50 p-4" data-testid="mj-summary">
            <div className="panel w-full max-w-sm p-4 text-center">
              <Icon3d name={summary.ok / summary.all >= 0.7 ? 'party-popper' : 'slightly-smiling-face'} className="mx-auto h-14 w-14" />
              <p className="font-display text-xl font-extrabold">Feierabend!</p>
              <p className="mt-1 text-sm font-bold text-ink/70">
                Phục vụ đúng {summary.ok}/{summary.all} khách{summary.fraction < 1 ? ' · nghỉ giữa ca' : ''}
              </p>
              <p className="mt-1 text-sm font-bold text-ink/70">Tiếng Đức của bạn cũng tiến bộ thêm một chút.</p>
              <button type="button" data-testid="mj-close" onClick={() => onDone(summary)} className="mt-3 rounded-xl btn-jade px-6 py-2 font-display text-lg font-extrabold">
                Nhận lương
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
