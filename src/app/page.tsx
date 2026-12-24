'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { supabase } from '@/lib/supabase'

type Notice = { kind: 'success' | 'error'; text: string }

function usePressable(disabled: boolean) {
  const [down, setDown] = useState(false)

  const release = () => setDown(false)

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDown(true)
  }

  return {
    down,
    pressProps: {
      'data-pressed': down ? 'true' : 'false',
      onPointerDown,
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
    },
  }
}

function AnswerButton({
  label,
  tone,
  selected,
  disabled,
  onSelect,
}: {
  label: string
  tone: 'yes' | 'no'
  selected: boolean
  disabled: boolean
  onSelect: () => void
}) {
  const { down, pressProps } = usePressable(disabled)

  let colorClass = 'bg-gray-200 text-gray-900 hover:bg-gray-300'
  if (down && !selected) {
    colorClass = 'bg-gray-400 text-gray-900'
  } else if (tone === 'yes' && selected) {
    colorClass = down
      ? 'bg-green-800 text-white ring-2 ring-green-900 ring-offset-2'
      : 'bg-green-600 text-white ring-2 ring-green-800 ring-offset-2'
  } else if (tone === 'no' && selected) {
    colorClass = down
      ? 'bg-red-800 text-white ring-2 ring-red-900 ring-offset-2'
      : 'bg-red-600 text-white ring-2 ring-red-800 ring-offset-2'
  }

  return (
    <button
      type="button"
      className={`pressable min-h-11 min-w-16 rounded px-4 py-2 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 disabled:opacity-50 ${colorClass}`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      {...pressProps}
    >
      {label}
    </button>
  )
}

export default function Home() {
  const [paidCost, setPaidCost] = useState<boolean | null>(null)
  const [memo, setMemo] = useState('')
  const [notice, setNotice] = useState<Notice | null>(null)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const { down: submitDown, pressProps: submitPressProps } = usePressable(saving)

  const choose = (value: boolean) => {
    if (savingRef.current) return
    setPaidCost(value)
    setNotice(null)
  }

  const handleSubmit = async () => {
    if (savingRef.current) return
    if (paidCost === null) {
      setNotice({ kind: 'error', text: 'Yes か No を選んでください' })
      return
    }

    savingRef.current = true
    setSaving(true)
    setNotice(null)

    try {
      const { error } = await supabase.from('records').insert({
        paid_cost: paidCost,
        memo: memo || null,
      })

      if (error) {
        setNotice({
          kind: 'error',
          text: '記録できませんでした: ' + error.message,
        })
        return
      }

      setNotice({ kind: 'success', text: '記録しました' })
      setPaidCost(null)
      setMemo('')
    } catch {
      setNotice({
        kind: 'error',
        text: '記録できませんでした。接続を確認して、もう一度押してください。',
      })
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const submitColor = saving
    ? 'bg-blue-600'
    : submitDown
      ? 'bg-blue-800'
      : 'bg-blue-600 hover:bg-blue-700'

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-6 text-2xl font-bold">今日の記録</h1>

      <div className="mb-4">
        <p id="paid-cost-label" className="mb-2">
          代価を払ったか？
        </p>
        <div className="flex gap-4" role="group" aria-labelledby="paid-cost-label">
          <AnswerButton
            label="Yes"
            tone="yes"
            selected={paidCost === true}
            disabled={saving}
            onSelect={() => choose(true)}
          />
          <AnswerButton
            label="No"
            tone="no"
            selected={paidCost === false}
            disabled={saving}
            onSelect={() => choose(false)}
          />
        </div>
        <p className="mt-3 min-h-5 text-sm font-medium" aria-live="polite">
          {paidCost === true && <span className="text-green-800">Yes を選択中</span>}
          {paidCost === false && <span className="text-red-800">No を選択中</span>}
        </p>
      </div>

      <div className="mb-4">
        <p className="mb-2">メモ（任意）</p>
        <textarea
          value={memo}
          onChange={(e) => {
            setMemo(e.target.value)
            setNotice(null)
          }}
          className="w-full rounded border border-gray-300 p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
          rows={3}
          disabled={saving}
        />
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={saving}
        aria-busy={saving}
        className={`pressable min-h-11 rounded px-6 py-2 font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 disabled:opacity-60 ${submitColor}`}
        {...submitPressProps}
      >
        {saving ? '記録中…' : '記録する'}
      </button>

      {notice && (
        <p
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={
            notice.kind === 'success'
              ? 'mt-4 rounded border border-green-300 bg-green-50 px-3 py-2 text-sm font-medium text-green-900'
              : 'mt-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-900'
          }
        >
          {notice.text}
        </p>
      )}
    </div>
  )
}
