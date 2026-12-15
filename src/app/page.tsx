'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const [paidCost, setPaidCost] = useState<boolean | null>(null)
  const [memo, setMemo] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async () => {
    if (paidCost === null) {
      setMessage('Yes か No を選んでください')
      return
    }

    const { error } = await supabase.from('records').insert({
      paid_cost: paidCost,
      memo: memo || null,
    })

    if (error) {
      setMessage('エラー: ' + error.message)
    } else {
      setMessage('記録しました')
      setPaidCost(null)
      setMemo('')
    }
  }

  return (
    <div className="p-8 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-6">今日の記録</h1>

      <div className="mb-4">
        <p className="mb-2">代価を払ったか？</p>
        <div className="flex gap-4">
          <button
            onClick={() => setPaidCost(true)}
            className={`px-4 py-2 rounded ${paidCost === true ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
          >
            Yes
          </button>
          <button
            onClick={() => setPaidCost(false)}
            className={`px-4 py-2 rounded ${paidCost === false ? 'bg-red-600 text-white' : 'bg-gray-200'}`}
          >
            No
          </button>
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-2">メモ（任意）</p>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          className="w-full border p-2 rounded"
          rows={3}
        />
      </div>

      <button
        onClick={handleSubmit}
        className="bg-blue-600 text-white px-6 py-2 rounded"
      >
        記録する
      </button>

      {message && <p className="mt-4">{message}</p>}
    </div>
  )
}