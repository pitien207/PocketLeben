import { useLocalize } from '../i18n/localized'
import { POST, postArrived, postDone, postDue, postLate } from '../game/systems/dePost'
import { runAction } from '../game/systems/actions'
import { dateLabel } from '../game/systems/say'
import { useFlags } from '../store/flagsStore'
import { useTime } from '../store/timeStore'
import { useUI } from '../store/uiStore'
import { Icon3d } from './Icon3d'
import { Sheet } from './Sheet'

/** 1.53 the German mailbox (spot `wg-post` in the WG / own flat → action `post.open`). */
export function PostPanel() {
  const panel = useUI((s) => s.panel)
  const closePanel = useUI((s) => s.closePanel)
  const localize = useLocalize()
  useFlags((s) => s.flags)
  const day = useTime((s) => s.day)
  if (panel?.type !== 'post') return null
  const letters = POST.filter((p) => postArrived(p.id))
  const open = letters.filter((p) => !postDone(p.id) && !postLate(p.id))
  const old = letters.filter((p) => postDone(p.id) || postLate(p.id))

  return (
    <Sheet title="Hộp thư · Briefkasten" icon="page-with-curl" onClose={closePanel}>
      <div className="max-h-[56vh] ui-scroll overflow-y-auto pr-0.5" data-testid="post-list">
        {letters.length === 0 && <p className="py-6 text-center text-sm font-bold text-ink/60">Hộp thư trống. Thư từ Bürgeramt, Finanzamt… sẽ đến đây.</p>}
        <div className="grid gap-2">
          {open.map((p) => {
            const due = postDue(p.id)
            return (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border-2 border-outline/25 bg-white/85 p-2.5" data-testid={`post-${p.id}`}>
                <Icon3d name={due !== null ? 'warning' : 'page-with-curl'} className="h-10 w-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-black tracking-wide text-ink/55 uppercase">{p.from}</p>
                  <p className="text-sm leading-tight font-black">{localize(p.title)}</p>
                  <p className="mt-0.5 text-[12px] leading-snug font-bold text-ink/70">{localize(p.blurb)}</p>
                  {due !== null && (
                    <p className={`mt-0.5 text-[12px] font-black ${due - day <= 2 ? 'text-lacquer' : 'text-ink/70'}`}>
                      Hạn chót: {dateLabel(due)}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  data-testid={`post-read-${p.id}`}
                  onClick={() => runAction('post.read', p.id)}
                  className="btn-jade shrink-0 rounded-xl px-3 py-2 text-sm font-extrabold"
                >
                  Đọc & xử lý
                </button>
              </div>
            )
          })}
          {old.length > 0 && <p className="mt-1 text-[12px] font-black tracking-wide text-ink/50 uppercase">Đã xử lý</p>}
          {old.map((p) => (
            <div key={p.id} className="flex items-center gap-2 rounded-xl bg-ink/5 px-2.5 py-1.5 text-[13px] font-bold text-ink/60" data-testid={`post-old-${p.id}`}>
              <Icon3d name={postLate(p.id) ? 'pouting-face' : 'check-mark-button'} className="h-5 w-5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">
                {p.from} · {localize(p.title)}
              </span>
              {postLate(p.id) && <span className="text-lacquer">trễ hạn</span>}
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  )
}
