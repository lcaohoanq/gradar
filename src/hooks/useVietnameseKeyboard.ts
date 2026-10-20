import { useEffect, useRef, useState } from 'react'
import type { VietTelexEngine } from '@viettelex/core'

export default function useVietnameseKeyboard() {
  const engine = useRef<VietTelexEngine | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    import('@viettelex/core').then(module => module.createEngine({ inputMethod: 'telex' })).then(instance => {
      if (cancelled) return instance.destroy()
      engine.current = instance
      setReady(true)
    }).catch(() => { if (!cancelled) setFailed(true) })
    return () => {
      cancelled = true
      engine.current?.destroy()
      engine.current = null
    }
  }, [])

  function insert(before: string, key: string) {
    const instance = engine.current
    if (!instance) return before
    // Seed from the text at the caret, so edits in the textarea, selections,
    // restored messages and clicks in the middle never reuse an outdated word.
    const word = before.match(/[\p{L}\p{M}]+$/u)?.[0] ?? ''
    instance.reset()
    instance.seed(word.normalize('NFC'))
    const action = /^[a-z]$/i.test(key) ? instance.feed(key) : instance.commitBoundary()
    const prefix = before.slice(0, before.length - word.length)
    const normalized = word.normalize('NFC')
    const composed = action.kind === 1
      ? normalized.slice(0, normalized.length - action.backspaces) + action.insert
      : normalized
    const consumed = /^[a-z]$/i.test(key) && action.kind !== 0
    return prefix + composed + (consumed ? '' : key)
  }

  return { ready, failed, insert }
}
