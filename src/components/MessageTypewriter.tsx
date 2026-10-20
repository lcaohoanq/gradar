import { memo, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CSSProperties, ReactNode, Ref } from 'react'
import illustration from '../assets/typewriter.svg?raw'
import { createTypewriterSound } from '../lib/typewriter-sound'
import '../styles/typewriter.css'

// Only the local illustration enters innerHTML. The editor is mounted by React.
const drawingMarkup = illustration.replace('aria-hidden="true"', '').replace(
  '<g data-part="typewriter-feed"><g data-part="typewriter-lines"></g></g>',
  '<g data-part="typewriter-feed"><g data-part="typewriter-lines"></g></g><foreignObject class="typewriter-paper-editor" x="8" y="8" width="114" height="84"><div xmlns="http://www.w3.org/1999/xhtml" data-part="typewriter-editor-slot"></div></foreignObject>',
)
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
}

export type TypewriterHandle = { strike: (key: string) => void }

export default function MessageTypewriter({ ref, message, editor, disabled, onFocus, onPress }: Props) {
  const [drawingRoot, setDrawingRoot] = useState<HTMLDivElement | null>(null)
  const editorTarget = drawingRoot?.querySelector('[data-part="typewriter-editor-slot"]')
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
    <div className="message-typewriter" ref={root} data-disabled={disabled} style={{ '--typewriter-zoom': zoom } as CSSProperties}>
      <div className="message-typewriter-viewport" ref={viewport}>
      <div
        role="group"
        data-typewriter-surface
        tabIndex={disabled ? -1 : 0}
        aria-label="Máy đánh chữ: nhấn để viết lời nhắn"
        aria-disabled={disabled}
        // A native textarea owns keyboard input so Vietnamese IMEs can compose,
        // replace syllables, move the caret and use the clipboard normally.
        onFocus={() => { if (!disabled) onFocus() }}
        onKeyDown={(event) => {
          if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault()
            onFocus()
          }
        }}
        onMouseDown={(event) => { if (!(event.target as Element).closest('textarea')) event.preventDefault() }}
        onClick={(event) => {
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
