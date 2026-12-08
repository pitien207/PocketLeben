import { useEffect, useMemo, useRef, useState } from 'react'
import { BUGS, DEVICES, KITCHEN_DISTRACT, RECIPES, SAFETY, SAFETY_TRAP, TICKETS, WIRES, tradeById, type BugHunt, type Device, type Step, type Ticket, type TradeId, type Wire } from '../../data/trades'
import { useLocalize } from '../../i18n/localized'
import { playSfx } from '../systems/audio'
import { AnswerButton, MinigameFrame, shuffle } from './common'

/**
 * 1.53 the three Ausbildung mini-games (data/trades.ts, systems/trades.ts):
 *  koch    — kitchen tickets: tap the steps of each dish in the right order before the clock runs out
 *  elektro — safety first (fuse off, test for voltage), then the right wire colour on every terminal
 *  fiae    — helpdesk tickets (pick the right first step) and bug hunts (tap the wrong line)
 * Reports correct / total to the host (shared result screen). testids `tr-*`.
 */

const NEXT_MS = 900

export function TradeGame({ trade, rank, exam, onComplete }: { trade: TradeId; rank: number; exam: boolean; onComplete: (correct: number, total: number) => void }) {
  const def = tradeById(trade)!
  const localize = useLocalize()
  const title = exam ? `${def.exam} · ${def.de}` : `${def.de} · ${localize(def.name)}`
  const r = exam ? 2 : Math.min(2, rank)
  if (trade === 'koch') return <KochGame title={title} rank={r} exam={exam} onComplete={onComplete} />
  if (trade === 'elektro') return <ElektroGame title={title} rank={r} exam={exam} onComplete={onComplete} />
  return <FiaeGame title={title} rank={r} exam={exam} onComplete={onComplete} />
}

type GameProps = { title: string; rank: number; exam: boolean; onComplete: (correct: number, total: number) => void }

function GlossToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button type="button" data-testid="tr-gloss" onClick={() => set(!on)} className={`rounded-full border-2 border-outline px-2 py-0.5 text-[11px] font-black ${on ? 'bg-gold' : 'bg-white/80'}`}>
      Dịch
    </button>
  )
}

/** Seconds left, ticking 4× a second; calls `onEnd` once at zero. */
function useCountdown(seconds: number, onEnd: () => void) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    const t0 = performance.now()
    const id = window.setInterval(() => {
      const l = Math.max(0, seconds - (performance.now() - t0) / 1000)
      setLeft(l)
      if (l <= 0) {
        window.clearInterval(id)
        end.current()
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [seconds])
  return left
}

// --- Koch ----------------------------------------------------------------------------------------------

function KochGame({ title, rank, exam, onComplete }: GameProps) {
  const total = exam ? 5 : 3 + rank
  const tickets = useMemo(() => {
    const pool = RECIPES.filter((r) => r.rank <= rank)
    return Array.from({ length: total }, () => {
      const recipe = pool[Math.floor(Math.random() * pool.length)]
      const distract = shuffle(KITCHEN_DISTRACT).slice(0, 2)
      return { recipe, buttons: shuffle([...recipe.steps, ...distract]) }
    })
  }, [rank, total])
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [good, setGood] = useState(0)
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null)
  const [gloss, setGloss] = useState(false)
  const over = useRef(false)
  const finish = (g: number) => {
    if (over.current) return
    over.current = true
    onComplete(g, total)
  }
  const left = useCountdown(exam ? 95 : 80 + rank * 15, () => finish(good))
  const t = tickets[index]
  if (!t) return null

  const next = (ok: boolean) => {
    const g = good + (ok ? 1 : 0)
    setGood(g)
    setFlash(ok ? 'ok' : 'bad')
    playSfx(ok ? 'success' : 'fail')
    window.setTimeout(() => {
      setFlash(null)
      setDone(0)
      setMistakes(0)
      if (index + 1 >= tickets.length) finish(g)
      else setIndex(index + 1)
    }, NEXT_MS)
  }
  const tap = (s: Step) => {
    if (flash || over.current) return
    const want = t.recipe.steps[done]
    if (s === want || s.de === want.de) {
      playSfx('click')
      const d = done + 1
      setDone(d)
      if (d >= t.recipe.steps.length) next(true)
    } else {
      playSfx('wrong')
      const m = mistakes + 1
      setMistakes(m)
      if (m >= 2) next(false)
    }
  }

  return (
    <MinigameFrame title={title} step={index} total={tickets.length} timer={left / (exam ? 95 : 80 + rank * 15)}>
      <div className="mb-2 flex items-center gap-2">
        <div className={`min-w-0 flex-1 rounded-xl border-2 border-dashed border-outline/40 bg-white px-3 py-1.5 ${flash === 'bad' ? 'bg-lacquer/15' : flash === 'ok' ? 'bg-jade/20' : ''}`}>
          <p className="text-[10px] font-black tracking-widest uppercase opacity-60">Bon #{index + 1}</p>
          <p className="text-base leading-tight font-black" data-testid="tr-dish">
            {t.recipe.de} <span className="text-[12px] font-bold opacity-60">· {t.recipe.vi}</span>
          </p>
        </div>
        <GlossToggle on={gloss} set={setGloss} />
      </div>
      <div className="mb-2 flex flex-wrap gap-1">
        {t.recipe.steps.map((s, i) => (
          <span key={i} className={`rounded-full px-2 py-0.5 text-[11px] font-black ${i < done ? 'bg-jade text-white' : 'bg-ink/10 text-ink/40'}`}>
            {i < done ? s.de : `${i + 1}`}
          </span>
        ))}
        <span className="ml-auto text-[11px] font-black text-lacquer">{mistakes > 0 ? `✕ ${mistakes}/2` : ''}</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 short:grid-cols-4">
        {t.buttons.map((s, i) => (
          <button key={`${index}-${i}`} type="button" data-testid={`tr-step-${i}`} data-step={s.de} onClick={() => tap(s)} className="btn-paper rounded-xl px-2 py-2 text-left text-[13px] leading-tight font-extrabold">
            {s.de}
            {gloss && <span className="block text-[11px] font-bold opacity-60">{s.vi}</span>}
          </button>
        ))}
      </div>
    </MinigameFrame>
  )
}

// --- Elektro -------------------------------------------------------------------------------------------

function ElektroGame({ title, rank, exam, onComplete }: GameProps) {
  const total = exam ? 4 : 3
  const devices = useMemo(() => {
    const pool = DEVICES.filter((d) => d.rank <= rank)
    const list: Device[] = shuffle(pool)
    while (list.length < total) list.push(pool[Math.floor(Math.random() * pool.length)])
    return list.slice(0, total).map((d) => ({ d, safety: shuffle([...SAFETY, SAFETY_TRAP]) }))
  }, [rank, total])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<'safety' | 'wire'>('safety')
  const [safe, setSafe] = useState(0)
  const [wires, setWires] = useState<(Wire | null)[]>([])
  const [good, setGood] = useState(0)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [gloss, setGloss] = useState(false)
  const cur = devices[index]
  if (!cur) return null

  const next = (ok: boolean, text: string) => {
    const g = good + (ok ? 1 : 0)
    setGood(g)
    setMsg({ ok, text })
    playSfx(ok ? 'success' : 'fail')
    window.setTimeout(() => {
      setMsg(null)
      setPhase('safety')
      setSafe(0)
      setWires([])
      if (index + 1 >= devices.length) onComplete(g, devices.length)
      else setIndex(index + 1)
    }, NEXT_MS + 500)
  }
  const tapSafety = (s: Step) => {
    if (msg) return
    if (s.de === SAFETY[safe]?.de) {
      playSfx('click')
      const n = safe + 1
      setSafe(n)
      if (n >= SAFETY.length) {
        setPhase('wire')
        setWires(cur.d.terminals.map(() => null))
      }
    } else next(false, s === SAFETY_TRAP ? 'Stromschlag! Chưa ngắt điện đã đấu dây.' : 'Sai thứ tự: phải ngắt cầu dao trước rồi mới đo điện.')
  }
  const powerOn = () => {
    if (msg) return
    const ok = cur.d.terminals.every((t, i) => wires[i] === t.wire)
    next(ok, ok ? 'Đèn sáng, mọi thứ an toàn. Gut gemacht!' : 'Kurzschluss! Có dây đấu sai màu.')
  }

  return (
    <MinigameFrame title={title} step={index} total={devices.length}>
      <div className="mb-2 flex items-center gap-2">
        <p className="min-w-0 flex-1 text-base leading-tight font-black" data-testid="tr-device">
          {cur.d.de} <span className="text-[12px] font-bold opacity-60">· {cur.d.vi}</span>
        </p>
        <GlossToggle on={gloss} set={setGloss} />
      </div>
      {msg && <p className={`mb-2 rounded-xl px-3 py-1.5 text-sm font-black ${msg.ok ? 'bg-jade/20 text-jade' : 'bg-lacquer/15 text-lacquer'}`}>{msg.text}</p>}
      {phase === 'safety' ? (
        <>
          <p className="mb-1.5 text-[12px] font-bold opacity-70">Trước khi chạm vào dây: làm gì trước? ({safe}/{SAFETY.length})</p>
          <div className="flex flex-col gap-1.5 short:grid short:grid-cols-3">
            {cur.safety.map((s, i) => (
              <AnswerButton key={`${index}-${i}`} state={safe > SAFETY.findIndex((x) => x.de === s.de) && s !== SAFETY_TRAP ? 'right' : 'idle'} disabled={!!msg} onClick={() => tapSafety(s)}>
                <span data-testid={`tr-safety-${i}`} data-step={s.de}>
                  {s.de}
                  {gloss && <span className="block text-[11px] font-bold opacity-60">{s.vi}</span>}
                </span>
              </AnswerButton>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            {cur.d.terminals.map((t, i) => (
              <div key={i} className="flex items-center gap-2 rounded-xl bg-white/80 px-2 py-1">
                <span className="w-24 shrink-0 text-[13px] leading-tight font-black">
                  {t.label}
                  {gloss && <span className="block text-[10px] font-bold opacity-60">{t.vi}</span>}
                </span>
                <div className="flex flex-1 flex-wrap gap-1">
                  {WIRES.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      data-testid={`tr-wire-${i}-${w.id}`}
                      aria-label={w.de}
                      onClick={() => !msg && setWires(wires.map((x, j) => (j === i ? w.id : x)))}
                      className={`h-7 w-9 rounded-lg border-2 ${wires[i] === w.id ? 'scale-110 border-ink ring-2 ring-gold' : 'border-outline/40'}`}
                      style={{ background: w.stripe ? `repeating-linear-gradient(45deg, ${w.color} 0 6px, ${w.stripe} 6px 12px)` : w.color }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          {gloss && <p className="mt-1 text-[11px] font-bold opacity-60">{WIRES.map((w) => `${w.de} = ${w.vi}`).join(' · ')}</p>}
          <button
            type="button"
            data-testid="tr-power"
            disabled={wires.some((w) => !w) || !!msg}
            onClick={powerOn}
            className={`mt-2 w-full rounded-2xl py-2.5 font-extrabold ${wires.some((w) => !w) ? 'bg-ink/15 text-ink/50' : 'btn-jade'}`}
          >
            Einschalten · Đóng điện
          </button>
        </>
      )}
    </MinigameFrame>
  )
}

// --- Fachinformatiker -----------------------------------------------------------------------------------

type ItTask = { kind: 'ticket'; t: Ticket; options: Ticket['options'] } | { kind: 'bug'; b: BugHunt }

function FiaeGame({ title, rank, exam, onComplete }: GameProps) {
  const localize = useLocalize()
  const tasks = useMemo<ItTask[]>(() => {
    const nBugs = exam ? 3 : rank === 0 ? 0 : rank + 1
    const nTickets = exam ? 3 : 4 - (rank > 0 ? 1 : 0)
    const t: ItTask[] = shuffle(TICKETS)
      .slice(0, nTickets)
      .map((x) => ({ kind: 'ticket', t: x, options: shuffle(x.options) }))
    const b: ItTask[] = shuffle(BUGS)
      .slice(0, nBugs)
      .map((x) => ({ kind: 'bug', b: x }))
    return shuffle([...t, ...b])
  }, [rank, exam])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [good, setGood] = useState(0)
  const [gloss, setGloss] = useState(false)
  const task = tasks[index]
  if (!task) return null

  const answer = (i: number, ok: boolean) => {
    if (picked !== null) return
    setPicked(i)
    playSfx(ok ? 'right' : 'wrong')
    const g = good + (ok ? 1 : 0)
    setGood(g)
    window.setTimeout(() => {
      setPicked(null)
      if (index + 1 >= tasks.length) onComplete(g, tasks.length)
      else setIndex(index + 1)
    }, NEXT_MS + 600)
  }

  return (
    <MinigameFrame title={title} step={index} total={tasks.length}>
      {task.kind === 'ticket' ? (
        <>
          <div className="mb-2 flex items-start gap-2">
            <div className="min-w-0 flex-1 rounded-xl bg-white px-3 py-1.5 shadow-[inset_0_0_0_2px_#c9d6e6]">
              <p className="text-[10px] font-black tracking-widest uppercase opacity-60">Ticket #{4711 + index}</p>
              <p className="text-[15px] leading-tight font-black" data-testid="tr-ticket">
                „{task.t.de}“
              </p>
              {gloss && <p className="text-[12px] font-bold opacity-60">{task.t.vi}</p>}
            </div>
            <GlossToggle on={gloss} set={setGloss} />
          </div>
          <p className="mb-1.5 text-[12px] font-bold opacity-70">Bước đầu tiên nên làm?</p>
          <div className="flex flex-col gap-1.5">
            {task.options.map((o, i) => (
              <AnswerButton key={`${index}-${i}`} state={picked === null ? 'idle' : picked === i ? (o.ok ? 'right' : 'wrong') : o.ok ? 'right' : 'dim'} disabled={picked !== null} onClick={() => answer(i, !!o.ok)}>
                <span data-testid={`tr-opt-${i}`} data-ok={o.ok ? 1 : 0}>
                  {o.de}
                  {gloss && <span className="block text-[11px] font-bold opacity-70">{o.vi}</span>}
                </span>
              </AnswerButton>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="mb-1.5 text-sm font-black">Bug: {localize(task.b.task)}</p>
          <p className="mb-1 text-[12px] font-bold opacity-70">Chạm vào dòng bị sai.</p>
          <div className="rounded-xl bg-[#1f2430] p-2 font-mono text-[13px] text-[#d8e0ee]">
            {task.b.lines.map((l, i) => (
              <button
                key={`${index}-${i}`}
                type="button"
                data-testid={`tr-line-${i}`}
                data-bug={i === task.b.bug ? 1 : 0}
                onClick={() => answer(i, i === task.b.bug)}
                className={`block w-full rounded px-1.5 py-1 text-left whitespace-pre ${picked !== null && i === task.b.bug ? 'bg-jade/40' : picked === i ? 'bg-lacquer/50' : 'active:bg-white/10'}`}
              >
                <span className="mr-2 opacity-40">{i + 1}</span>
                {l}
              </button>
            ))}
          </div>
          {picked !== null && <p className="mt-1.5 text-[12px] font-black text-jade">✓ {localize(task.b.why)}</p>}
        </>
      )}
    </MinigameFrame>
  )
}
