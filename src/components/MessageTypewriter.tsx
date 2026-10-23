import { memo, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CSSProperties, ReactNode, Ref } from 'react'
import illustration from '../assets/typewriter.svg?raw'
import lampIllustration from '../assets/desk-lamp.svg?raw'
import padIllustration from '../assets/desk-pad.svg?raw'
import { createTypewriterSound } from '../lib/typewriter-sound'
import '../styles/typewriter.css'

// Only the local illustration enters innerHTML. The editor is mounted by React.
const machineMarkup = illustration.replace(/^.*?<svg[^>]*>/s, '').replace('</svg>', '').replace(
  '<g data-part="typewriter-feed"><g data-part="typewriter-lines"></g></g>',
  '<g data-part="typewriter-feed"><g data-part="typewriter-lines"></g></g><foreignObject class="typewriter-paper-editor" x="8" y="8" width="114" height="84"><div xmlns="http://www.w3.org/1999/xhtml" data-part="typewriter-editor-slot"></div></foreignObject>',
)
const lampMarkup = lampIllustration.replace(/^.*?<svg[^>]*>/s, '').replace('</svg>', '')
const padMarkup = padIllustration.replace(/^.*?<svg[^>]*>/s, '').replace('</svg>', '')
const drawingMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -45 800 525">
  <defs>
    <filter id="desk-lamp-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="desk-lamp-bloom" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>
    <linearGradient id="desk-light-cone" x1="452" y1="45" x2="360" y2="320" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ffd397" stop-opacity=".26"/><stop offset=".55" stop-color="#ffc77b" stop-opacity=".09"/><stop offset="1" stop-color="#ffb05c" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="desk-light-pool"><stop stop-color="#dca25c" stop-opacity=".28"/><stop offset="1" stop-color="#dca25c" stop-opacity="0"/></radialGradient>
  </defs>
  ${padMarkup}
  <ellipse class="desk-light-pool" cx="335" cy="275" rx="285" ry="155" fill="url(#desk-light-pool)"/>
  <g class="typewriter-entrance"><g class="typewriter-machine">${machineMarkup}</g></g>
  <path class="desk-light-cone" d="M426 30 Q452 18 480 44 L540 323 Q360 410 165 275 Z" fill="url(#desk-light-cone)"/>
  <g class="desk-lamp-entrance">
    <g class="desk-lamp" transform="translate(220 -70)">${lampMarkup}</g>
    <foreignObject class="desk-lamp-control" x="608" y="126" width="54" height="46"><div xmlns="http://www.w3.org/1999/xhtml" data-part="desk-lamp-control-slot"></div></foreignObject>
  </g>
</svg>`
const Drawing = memo(function Drawing({ onMount }: { onMount: Ref<HTMLDivElement> }) {
  return <div ref={onMount} className="message-typewriter-drawing" dangerouslySetInnerHTML={{ __html: drawingMarkup }} />
})

type Props = {
  ref?: Ref<TypewriterHandle>
  message: string
  editor?: ReactNode
  disabled: boolean
  onFocus: () => void
  onPress: (key: string) => void
  lampOn: boolean
  onToggleLamp: () => void
}

export type TypewriterHandle = { strike: (key: string) => void }

export default function MessageTypewriter({ ref, message, editor, disabled, onFocus, onPress, lampOn, onToggleLamp }: Props) {
  const [drawingRoot, setDrawingRoot] = useState<HTMLDivElement | null>(null)
  const editorTarget = drawingRoot?.querySelector('[data-part="typewriter-editor-slot"]')
  const lampTarget = drawingRoot?.querySelector('[data-part="desk-lamp-control-slot"]')
  const root = useRef<HTMLDivElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const sound = useRef<ReturnType<typeof createTypewriterSound> | null>(null)
  const [muted] = useState(false)
  const [zoom] = useState(1)
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const lastStrike = useRef(0)
  const lastLine = useRef(1)
  const bellRang = useRef(false)

  useEffect(() => {
    const container = viewport.current
    const drawing = container?.firstElementChild
    if (!container || !drawing) return
    // Keep the enlarged machine centered when its available width or zoom changes.
    const observer = new ResizeObserver(() => {
      container.scrollLeft = Math.max(0, (container.scrollWidth - container.clientWidth) / 2)
    })
    observer.observe(container)
    observer.observe(drawing)
    return () => observer.disconnect()
  }, [])

  function after(name: string, delay: number, callback: () => void) {
    clearTimeout(timers.current.get(name))
    timers.current.set(name, setTimeout(() => {
      timers.current.delete(name)
      callback()
    }, delay))
  }

  useImperativeHandle(ref, () => ({
    strike(key) {
      if (disabled || !root.current || !root.current.getClientRects().length) return
      lastStrike.current = performance.now()
      if (!muted) {
        sound.current ??= createTypewriterSound()
        sound.current.play()
      }
      const shifted: Record<string, string> = { '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', ':': ';', '<': ',', '>': '.', '?': '/' }
      const baseKey = key.normalize('NFD')[0]?.toLowerCase()
      const physicalKey = key.length === 1 ? (shifted[key] ?? (baseKey === 'đ' ? 'd' : baseKey)) : key
      function flash(element: Element | null, name: string, duration = 160) {
        if (!element) return
        element.classList.add('down', 'lit')
        after(`${name}-down`, 110, () => element.classList.remove('down'))
        after(`${name}-lit`, duration, () => element.classList.remove('lit'))
      }
      const keys = [...root.current.querySelectorAll('[data-key]')]
      flash(keys.find(element => element.getAttribute('data-key') === physicalKey) ?? null, physicalKey)
      if (key === 'Enter') flash(root.current.querySelector('[data-part="typewriter-lever"]'), 'lever', 260)
      root.current.classList.add('is-typing')
      after('typing', 1500, () => root.current?.classList.remove('is-typing'))
      after('ink', 1500, () => root.current?.querySelector('.tw-strike')?.classList.remove('tw-strike'))
    },
  }))

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
      pending.clear()
      sound.current?.close()
    }
  }, [])

  useEffect(() => {
    const drawing = root.current
    if (!drawing) return
    const lines = ['']
    for (const character of Array.from(message.normalize('NFC'))) {
      if (character === '\n') lines.push('')
      else {
        if (Array.from(lines.at(-1)!).length >= 32) lines.push('')
        lines[lines.length - 1] += character
      }
    }
    const paper = drawing.querySelector('[data-part="typewriter-lines"]')!
    const active = drawing.getClientRects().length > 0 && performance.now() - lastStrike.current < 1500 && lastStrike.current > 0
    paper.replaceChildren(...lines.slice(-6).map((line, index, visible) => {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      text.setAttribute('x', '8')
      text.setAttribute('y', String(72 + (lines.length - visible.length + index) * 7.5))
      text.setAttribute('font-size', '6')
      text.setAttribute('class', 'tw-ink')
      text.textContent = line
      if (active && index === visible.length - 1 && line) {
        const characters = Array.from(line)
        text.textContent = characters.slice(0, -1).join('')
        const strike = document.createElementNS('http://www.w3.org/2000/svg', 'tspan')
        strike.setAttribute('class', 'tw-strike')
        strike.textContent = characters.at(-1)!
        text.append(strike)
      }
      return text
    }))
    const column = Array.from(lines.at(-1)!).length
    const carriage = drawing.querySelector<SVGGElement>('[data-part="typewriter-carriage"]')!
    if (active && lines.length !== lastLine.current) {
      carriage.classList.add('returning')
      after('return', 420, () => carriage.classList.remove('returning'))
    }
    lastLine.current = lines.length
    carriage.style.transform = `translate(${-column * 3.5 * Math.cos(Math.PI / 6)}px, ${-column * 3.5 * 0.5}px)`
    const feed = drawing.querySelector<SVGGElement>('[data-part="typewriter-feed"]')!
    feed.style.transform = `translateY(${-(lines.length - 1) * 7.5}px)`
    drawing.querySelector('[data-part="typewriter-bell"]')?.classList.toggle('hot', column >= 28)
    if (column >= 28 && !bellRang.current && active && !muted) sound.current?.play(true)
    bellRang.current = column >= 28
  }, [message, muted])

  return (
    <div className="message-typewriter" ref={root} data-disabled={disabled} data-lamp-on={lampOn} style={{ '--typewriter-zoom': zoom } as CSSProperties}>
      <div className="message-typewriter-viewport" ref={viewport}>
      <div
        role="group"
        data-typewriter-surface
        tabIndex={disabled ? -1 : 0}
        aria-label="Máy đánh chữ: nhấn để viết lời nhắn"
        aria-disabled={disabled}
        // A native textarea owns keyboard input so Vietnamese IMEs can compose,
        // replace syllables, move the caret and use the clipboard normally.
        onFocus={(event) => { if (!disabled && !(event.target as Element).closest('button')) onFocus() }}
        onKeyDown={(event) => {
          if ((event.target as Element).closest('button')) return
          if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault()
            onFocus()
          }
        }}
        onMouseDown={(event) => { if (!(event.target as Element).closest('textarea, button')) event.preventDefault() }}
        onClick={(event) => {
          if ((event.target as Element).closest('button')) return
          if (disabled) return
          const target = event.target as Element
          const key = target.closest('[data-key]')?.getAttribute('data-key')
          if (key !== undefined && key !== null) {
            event.currentTarget.focus({ preventScroll: true })
            onPress(key)
          }
          else if (target.closest('[data-part="typewriter-lever"]')) {
            event.currentTarget.focus({ preventScroll: true })
            onPress('Enter')
          }
          else onFocus()
        }}
      >
        <Drawing onMount={setDrawingRoot} />
      </div>
      </div>
      {editorTarget && editor && createPortal(editor, editorTarget)}
      {lampTarget && createPortal(
        <button type="button" className="desk-lamp-switch" aria-label="Đèn bàn" aria-disabled={false} aria-pressed={lampOn} title={lampOn ? 'Tắt đèn bàn' : 'Bật đèn bàn'} onClick={onToggleLamp}>
          <span className="visually-hidden">{lampOn ? 'Tắt đèn bàn' : 'Bật đèn bàn'}</span>
          <span className="desk-lamp-switch-hint" aria-hidden="true">Bật đèn ↑</span>
        </button>, lampTarget,
      )}
      {/* <p className="message-typewriter-caption">Telex: aa → â · dd → đ · s/f/r/x/j để thêm dấu</p> */}
      {/* <div className="message-typewriter-tools">
        <label className="message-typewriter-zoom">
          Cỡ máy
          <input aria-label="Cỡ máy đánh chữ" type="range" min="1" max="2" step="0.25" value={zoom} onChange={event => setZoom(Number(event.currentTarget.value))} />
          <output>{Math.round(zoom * 100)}%</output>
        </label>
      <button className="message-typewriter-start" type="button" aria-pressed={!muted} onClick={() => {
        setMuted(!muted)
        if (!muted) sound.current?.close()
      }}>
        Âm thanh: {muted ? 'Tắt' : 'Bật'}
      </button>
      </div>
      <p className="message-typewriter-caption">Kéo thanh để phóng to · Cuộn trong khung để xem các phím.</p> */}
    </div>
  )
}
