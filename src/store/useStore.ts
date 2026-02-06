import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  StoreState,
  Scenario,
  Account,
  LifeEvent,
  RothConversion,
  UserProfile,
  AppSettings,
} from '@/types'
import { generateId } from '@/utils/id'
import { createIdbStorage } from './persistence'

function createDefaultScenario(): Scenario {
  const now = new Date().toISOString()
  return {
    id: generateId(),
    name: 'Base Case',
    description: 'Default retirement scenario',
    accounts: [],
    lifeEvents: [],
    rothConversions: [],
    createdAt: now,
    updatedAt: now,
  }
}

const defaultProfile: UserProfile = {
  name: '',
  currentAge: 30,
  retirementAge: 65,
  lifeExpectancy: 90,
  filingStatus: 'single',
  annualExpenses: 60000,
  inflationRate: 2.5,
  safeWithdrawalRate: 4.0,
  state: '',
}

const defaultSettings: AppSettings = {
  showInflationAdjusted: false,
  defaultGrowthRate: 7.0,
  monteCarloSimulations: 1000,
  chartAnimations: true,
}

interface StoreActions {
  // Scenario actions
  addScenario: (name: string, description?: string) => string
  duplicateScenario: (id: string) => string
  updateScenario: (id: string, updates: Partial<Pick<Scenario, 'name' | 'description'>>) => void
  deleteScenario: (id: string) => void
  setActiveScenario: (id: string) => void

  // Account actions
  addAccount: (account: Omit<Account, 'id'>) => string
  updateAccount: (accountId: string, updates: Partial<Account>) => void
  deleteAccount: (accountId: string) => void
  toggleAccount: (accountId: string) => void

  // Life event actions
  addLifeEvent: (event: Omit<LifeEvent, 'id'>) => string
  updateLifeEvent: (eventId: string, updates: Partial<LifeEvent>) => void
  deleteLifeEvent: (eventId: string) => void

  // Roth conversion actions
  addRothConversion: (conversion: Omit<RothConversion, 'id'>) => string
  updateRothConversion: (conversionId: string, updates: Partial<RothConversion>) => void
  deleteRothConversion: (conversionId: string) => void

  // Profile & settings
  updateProfile: (updates: Partial<UserProfile>) => void
  updateSettings: (updates: Partial<AppSettings>) => void

  // Getters
  getActiveScenario: () => Scenario | undefined
  getActiveAccounts: () => Account[]

  // Data management
  exportAllData: () => string
  importAllData: (json: string) => void
  resetAllData: () => void
}

const defaultScenario = createDefaultScenario()

export const useStore = create<StoreState & StoreActions>()(
  persist(
    (set, get) => ({
      // State
      userProfile: defaultProfile,
      settings: defaultSettings,
      scenarios: [defaultScenario],
      activeScenarioId: defaultScenario.id,
      lastSaved: null,
      isHydrated: false,

      // Scenario actions
      addScenario: (name, description = '') => {
        const id = generateId()
        const now = new Date().toISOString()
        const scenario: Scenario = {
          id,
          name,
          description,
          accounts: [],
          lifeEvents: [],
          rothConversions: [],
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({
          scenarios: [...state.scenarios, scenario],
          lastSaved: now,
        }))
        return id
      },

      duplicateScenario: (id) => {
        const state = get()
        const source = state.scenarios.find((s) => s.id === id)
        if (!source) return ''
        const newId = generateId()
        const now = new Date().toISOString()
        const duplicate: Scenario = {
          ...JSON.parse(JSON.stringify(source)),
          id: newId,
          name: `${source.name} (Copy)`,
          createdAt: now,
          updatedAt: now,
          accounts: source.accounts.map((a) => ({ ...a, id: generateId() })),
          lifeEvents: source.lifeEvents.map((e) => ({ ...e, id: generateId() })),
          rothConversions: source.rothConversions.map((r) => ({ ...r, id: generateId() })),
        }
        set((state) => ({
          scenarios: [...state.scenarios, duplicate],
          lastSaved: now,
        }))
        return newId
      },

      updateScenario: (id, updates) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: now } : s,
          ),
          lastSaved: now,
        }))
      },

      deleteScenario: (id) => {
        const state = get()
        if (state.scenarios.length <= 1) return
        const now = new Date().toISOString()
        const remaining = state.scenarios.filter((s) => s.id !== id)
        set({
          scenarios: remaining,
          activeScenarioId: state.activeScenarioId === id ? remaining[0].id : state.activeScenarioId,
          lastSaved: now,
        })
      },

      setActiveScenario: (id) => {
        set({ activeScenarioId: id })
      },

      // Account actions
      addAccount: (account) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? { ...s, accounts: [...s.accounts, { ...account, id }], updatedAt: now }
              : s,
          ),
          lastSaved: now,
        }))
        return id
      },

      updateAccount: (accountId, updates) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? {
                  ...s,
                  accounts: s.accounts.map((a) =>
                    a.id === accountId ? { ...a, ...updates } : a,
                  ),
                  updatedAt: now,
                }
              : s,
          ),
          lastSaved: now,
        }))
      },

      deleteAccount: (accountId) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? { ...s, accounts: s.accounts.filter((a) => a.id !== accountId), updatedAt: now }
              : s,
          ),
          lastSaved: now,
        }))
      },

      toggleAccount: (accountId) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? {
                  ...s,
                  accounts: s.accounts.map((a) =>
                    a.id === accountId ? { ...a, enabled: !a.enabled } : a,
                  ),
                  updatedAt: now,
                }
              : s,
          ),
          lastSaved: now,
        }))
      },

      // Life event actions
      addLifeEvent: (event) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? { ...s, lifeEvents: [...s.lifeEvents, { ...event, id }], updatedAt: now }
              : s,
          ),
          lastSaved: now,
        }))
        return id
      },

      updateLifeEvent: (eventId, updates) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? {
                  ...s,
                  lifeEvents: s.lifeEvents.map((e) =>
                    e.id === eventId ? { ...e, ...updates } : e,
                  ),
                  updatedAt: now,
                }
              : s,
          ),
          lastSaved: now,
        }))
      },

      deleteLifeEvent: (eventId) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? { ...s, lifeEvents: s.lifeEvents.filter((e) => e.id !== eventId), updatedAt: now }
              : s,
          ),
          lastSaved: now,
        }))
      },

      // Roth conversion actions
      addRothConversion: (conversion) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? { ...s, rothConversions: [...s.rothConversions, { ...conversion, id }], updatedAt: now }
              : s,
          ),
          lastSaved: now,
        }))
        return id
      },

      updateRothConversion: (conversionId, updates) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? {
                  ...s,
                  rothConversions: s.rothConversions.map((r) =>
                    r.id === conversionId ? { ...r, ...updates } : r,
                  ),
                  updatedAt: now,
                }
              : s,
          ),
          lastSaved: now,
        }))
      },

      deleteRothConversion: (conversionId) => {
        const now = new Date().toISOString()
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? { ...s, rothConversions: s.rothConversions.filter((r) => r.id !== conversionId), updatedAt: now }
              : s,
          ),
          lastSaved: now,
        }))
      },

      // Profile & settings
      updateProfile: (updates) => {
        const now = new Date().toISOString()
        set((state) => ({
          userProfile: { ...state.userProfile, ...updates },
          lastSaved: now,
        }))
      },

      updateSettings: (updates) => {
        const now = new Date().toISOString()
        set((state) => ({
          settings: { ...state.settings, ...updates },
          lastSaved: now,
        }))
      },

      // Getters
      getActiveScenario: () => {
        const state = get()
        return state.scenarios.find((s) => s.id === state.activeScenarioId)
      },

      getActiveAccounts: () => {
        const state = get()
        const scenario = state.scenarios.find((s) => s.id === state.activeScenarioId)
        return scenario?.accounts ?? []
      },

      // Data management
      exportAllData: () => {
        const state = get()
        return JSON.stringify({
          userProfile: state.userProfile,
          settings: state.settings,
          scenarios: state.scenarios,
          activeScenarioId: state.activeScenarioId,
          exportedAt: new Date().toISOString(),
        }, null, 2)
      },

      importAllData: (json) => {
        const data = JSON.parse(json)
        const now = new Date().toISOString()
        set({
          userProfile: data.userProfile,
          settings: data.settings,
          scenarios: data.scenarios,
          activeScenarioId: data.activeScenarioId,
          lastSaved: now,
        })
      },

      resetAllData: () => {
        const newScenario = createDefaultScenario()
        set({
          userProfile: defaultProfile,
          settings: defaultSettings,
          scenarios: [newScenario],
          activeScenarioId: newScenario.id,
          lastSaved: new Date().toISOString(),
        })
      },
    }),
    {
      name: 'retirement-planner-state',
      storage: createIdbStorage<StoreState & StoreActions>(),
      onRehydrateStorage: () => {
        return (state) => {
          if (state) {
            state.isHydrated = true
          }
        }
      },
    },
  ),
)
