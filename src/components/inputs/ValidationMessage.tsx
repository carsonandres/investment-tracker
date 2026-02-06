import { AlertCircle, AlertTriangle } from 'lucide-react'

interface ValidationMessageProps {
  type: 'error' | 'warning'
  message: string
}

export default function ValidationMessage({ type, message }: ValidationMessageProps) {
  const Icon = type === 'error' ? AlertCircle : AlertTriangle
  const colors = type === 'error'
    ? 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950 dark:border-red-800'
    : 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950 dark:border-amber-800'

  return (
    <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${colors}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{message}</span>
    </div>
  )
}
