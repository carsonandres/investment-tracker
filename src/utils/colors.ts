import type { AccountType } from '@/types'

export const accountColors: Record<AccountType, { hex: string; bg: string; text: string; border: string }> = {
  '401k': {
    hex: '#6366f1',
    bg: 'bg-[#6366f1]',
    text: 'text-[#6366f1]',
    border: 'border-[#6366f1]',
  },
  'roth-ira': {
    hex: '#8b5cf6',
    bg: 'bg-[#8b5cf6]',
    text: 'text-[#8b5cf6]',
    border: 'border-[#8b5cf6]',
  },
  'traditional-ira': {
    hex: '#a78bfa',
    bg: 'bg-[#a78bfa]',
    text: 'text-[#a78bfa]',
    border: 'border-[#a78bfa]',
  },
  'hsa': {
    hex: '#10b981',
    bg: 'bg-[#10b981]',
    text: 'text-[#10b981]',
    border: 'border-[#10b981]',
  },
  'brokerage': {
    hex: '#f59e0b',
    bg: 'bg-[#f59e0b]',
    text: 'text-[#f59e0b]',
    border: 'border-[#f59e0b]',
  },
  '529': {
    hex: '#06b6d4',
    bg: 'bg-[#06b6d4]',
    text: 'text-[#06b6d4]',
    border: 'border-[#06b6d4]',
  },
  'social-security': {
    hex: '#ec4899',
    bg: 'bg-[#ec4899]',
    text: 'text-[#ec4899]',
    border: 'border-[#ec4899]',
  },
}

export const accountTypeLabels: Record<AccountType, string> = {
  '401k': '401(k)',
  'roth-ira': 'Roth IRA',
  'traditional-ira': 'Traditional IRA',
  'hsa': 'HSA',
  'brokerage': 'Brokerage',
  '529': '529 Plan',
  'social-security': 'Social Security',
}
