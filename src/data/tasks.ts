import type { I18nKey } from '../i18n'
import { CONFIG } from './config'
import type { SkillId } from './skills'

/**
 * WorkStation tasks (plan §5.3). A task is pure data: the engine
 * (game/systems/work.ts + components/WorkStation.tsx) runs any task defined here.
 *
 * How a shift works: customers arrive one at a time with a request. Pressing the
 * actions the request needs fulfils it (order doesn't matter); a wrong action spills
 * the drink. Each outcome moves the satisfaction meter, which scales the wage.
 */

export type ActionIconName =
  | 'start'
  | 'coffee'
  | 'milk'
  | 'ice'
  | 'egg'
  | 'talk'
  | 'shop'
  | 'sleep'
  | 'save'
  | 'feed'
  | 'wipe'
  | 'comfort'
  | 'wheel'
  | 'door'
  | 'book'
  | 'passport'
  | 'ticket'
  | 'tram'
  | 'bottle'
  | 'hanger'
  | 'laptop'
  | 'number'
  | 'incense'
  | 'swing'
  | 'duck'
  // 1.42 the back yard, shop doors
  | 'chicken'
  | 'garden'
  | 'water'
  | 'enter'
  // 1.43 the first flight
  | 'seat'
  | 'board'
  // 1.44 München: look at a sight
  | 'sight'
  // 1.48 bus stops and the U-Bahn
  | 'bus'
  | 'metro'
  // 1.53 the German mailbox
  | 'mail'

export interface TaskAction {
  id: string
  labelKey: I18nKey
  icon: ActionIconName
  /** Colour of this ingredient's layer in the cup on the counter. */
  color: string
}

export interface TaskRequest {
  id: string
  labelKey: I18nKey
  /** Action ids needed (a multiset: repeat an id to need it twice). */
  needs: string[]
  /** Relative chance of being ordered (default 1). */
  weight?: number
}

export type JobBalance = (typeof CONFIG.jobs)[keyof typeof CONFIG.jobs]

export interface TaskDef extends JobBalance {
  id: string
  scene: 'VietnamStreet'
  nameKey: I18nKey
  skill: SkillId
  actions: TaskAction[]
  requests: TaskRequest[]
}

export const TASKS = {
  cafeBarista: {
    id: 'cafe-barista',
    scene: 'VietnamStreet',
    nameKey: 'task.cafeBarista',
    skill: 'barista',
    ...CONFIG.jobs.cafeBarista,
    actions: [
      { id: 'coffee', labelKey: 'action.coffee', icon: 'coffee', color: '#6b4226' },
      { id: 'milk', labelKey: 'action.milk', icon: 'milk', color: '#f6e4c0' },
      { id: 'ice', labelKey: 'action.ice', icon: 'ice', color: '#c9ecff' },
      { id: 'egg', labelKey: 'action.egg', icon: 'egg', color: '#ffe7a3' },
    ],
    requests: [
      { id: 'den-da', labelKey: 'drink.denDa', needs: ['coffee', 'ice'] },
      { id: 'nau-nong', labelKey: 'drink.nauNong', needs: ['coffee', 'milk'] },
      { id: 'sua-da', labelKey: 'drink.suaDa', needs: ['coffee', 'milk', 'ice'], weight: 2 },
      { id: 'bac-xiu', labelKey: 'drink.bacXiu', needs: ['milk', 'milk', 'coffee', 'ice'] },
      { id: 'trung', labelKey: 'drink.trung', needs: ['coffee', 'egg', 'milk'], weight: 2 },
    ],
  },
} satisfies Record<string, TaskDef>

export type TaskId = keyof typeof TASKS
