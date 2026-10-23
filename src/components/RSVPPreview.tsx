import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Invite } from '../data/invites'
import MessageTypewriter from './MessageTypewriter'
import type { TypewriterHandle } from './MessageTypewriter'
import useVietnameseKeyboard from '../hooks/useVietnameseKeyboard'
import useDeskLamp from '../hooks/useDeskLamp'
import '../styles/desk-lamp.css'
import {
  getRsvp,
  rsvpConfigured,
  submitRsvp,
  type RsvpStatus,
} from '../services/rsvp'

const statuses: Array<{
  value: RsvpStatus
  label: string
  description: string
}> = [
  { value: 'attending', label: 'Mình sẽ đến', description: 'Attending' },
  {
    value: 'declined',
    label: 'Tiếc là mình bận rồi',
    description: 'Can’t make it',
  },
  { value: 'maybe', label: 'Mình chưa chắc', description: 'Not sure yet' },
]

type Props = {
  invite: Invite
}

export default function RSVPPreview({ invite }: Props) {
  const [searchParams] = useSearchParams()
  const accessToken = searchParams.get('key') ?? ''
  const canConnect =
    invite.slug !== 'demo' && Boolean(accessToken) && rsvpConfigured
  const [status, setStatus] = useState<RsvpStatus | ''>('')
  const [partySize, setPartySize] = useState(1)
  const [message, setMessage] = useState('')
  const paperInput = useRef<HTMLTextAreaElement>(null)
  const messageInput = useRef<HTMLTextAreaElement>(null)
  const typewriter = useRef<TypewriterHandle>(null)
  const vietnameseKeyboard = useVietnameseKeyboard()
  const { section: lampSection, desktop: lampDesktop, phase: lampPhase, on: lampOn, canWrite: canWriteMessage, toggle: toggleLamp } = useDeskLamp()
  const [loading, setLoading] = useState(canConnect)
  const [submitting, setSubmitting] = useState(false)
  const [invalidLink, setInvalidLink] = useState(false)
  const [saved, setSaved] = useState(false)
  const [requestError, setRequestError] = useState(false)

  useEffect(() => {
    if (!canConnect) return
    let cancelled = false
    getRsvp(invite.slug, accessToken)
      .then((response) => {
        if (cancelled) return
        if (!response) {
          setInvalidLink(true)
          return
        }
        setStatus(response.status ?? '')
        setPartySize(response.partySize)
        setMessage(response.message)
      })
      .catch(() => {
        if (!cancelled) setRequestError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [accessToken, canConnect, invite.slug])

  const disabled = !canConnect || loading || submitting || invalidLink
  function activeMessageInput() {
    return window.matchMedia('(min-width: 1001px) and (hover: hover) and (pointer: fine)').matches
      ? paperInput.current : messageInput.current
  }

  function focusMessage() {
    if (!canWriteMessage) return
    activeMessageInput()?.focus({ preventScroll: true })
  }

  function changeMessage(inputEvent: ChangeEvent<HTMLTextAreaElement>) {
    const next = inputEvent.currentTarget.value
    let common = 0
    while (common < message.length && common < next.length && message[common] === next[common]) common++
    let suffix = 0
    while (suffix < message.length - common && suffix < next.length - common && message[message.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix++
    const inserted = Array.from(next.slice(common, next.length - suffix)).at(-1)
    typewriter.current?.strike(next.length < message.length ? 'Backspace' : inserted === '\n' ? 'Enter' : inserted ?? '')
    setMessage(next)
    setSaved(false)
  }

  function pressTypewriterKey(key: string) {
    if (disabled || !vietnameseKeyboard.ready || !canWriteMessage) return
    const input = activeMessageInput()
    const start = input?.selectionStart ?? message.length
    const end = input?.selectionEnd ?? message.length
    let before = message.slice(0, start)
    const after = message.slice(end)
    if (key === 'Backspace' && start === end) {
      before = Array.from(before).slice(0, -1).join('')
    }
    const composed = key === 'Backspace' ? before : vietnameseKeyboard.insert(before, key === 'Enter' ? '\n' : key)
    const next = composed + after
    if (next.length > 500) return
    typewriter.current?.strike(key)
    setMessage(next)
    setSaved(false)
    const caret = composed.length
    requestAnimationFrame(() => {
      input?.focus({ preventScroll: true })
      input?.setSelectionRange(caret, caret)
    })
  }
  const help = (() => {
    if (invite.slug === 'demo')
      return 'Đây là lời mời minh họa nên phản hồi không được lưu.'
    if (!rsvpConfigured)
      return 'Kết nối RSVP chưa được cấu hình trong bản dựng này.'
    if (!accessToken)
      return 'Liên kết này chưa có mã hồi âm. Hãy mở đúng đường dẫn riêng được gửi cho bạn.'
    if (invalidLink) return 'Mã hồi âm không hợp lệ hoặc đã ngừng hoạt động.'
    if (loading) return 'Đang kiểm tra phản hồi trước đó…'
    return ''
  })()

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    if (!status || disabled) return
    setSubmitting(true)
    setSaved(false)
    setRequestError(false)
    try {
      const response = await submitRsvp(invite.slug, accessToken, {
        status,
        partySize: status === 'attending' ? partySize : 1,
        message,
      })
      if (!response) throw new Error('RSVP_EMPTY_RESPONSE')
      setPartySize(response.partySize)
      setMessage(response.message)
      setSaved(true)
    } catch {
      setRequestError(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      ref={lampSection}
      id="rsvp"
      className={`rsvp-preview section-space${lampDesktop ? ' rsvp-lamp-section' : ''}`}
      data-lamp-phase={lampPhase}
      data-lamp-on={lampOn}
      aria-labelledby="rsvp-title"
    >
      <div className="rsvp-intro">
        {/* <p className="eyebrow">Một lời hồi âm</p> */}
        <MessageTypewriter
          ref={typewriter}
          message={message}
          disabled={disabled || !vietnameseKeyboard.ready || !canWriteMessage}
          lampOn={lampOn}
          onToggleLamp={toggleLamp}
          editor={
            <textarea
              ref={paperInput}
              className="typewriter-paper-input"
              aria-label="Gửi Hoàng một lời nhắn trên giấy"
              aria-describedby="paper-message-help"
              lang="vi"
              maxLength={500}
              value={message}
              disabled={disabled || !canWriteMessage}
              onChange={changeMessage}
              placeholder="Có vài lời muốn gửi Hoàng?"
            />
          }
          onFocus={focusMessage}
          onPress={pressTypewriterKey}
        />
        <div className="desk-writing-guide">
          <span className="desk-writing-eyebrow">Một góc nhỏ, vài lời thân thương</span>
          <p id="paper-message-help" role="status" aria-live="polite">
            {lampPhase === 'off' ? (message ? 'Bật đèn trên đế để viết tiếp nhé.' : 'Bật đèn trên đế để viết lời nhắn nhé.')
              : canWriteMessage ? 'Bấm vào tờ giấy để viết lời nhắn.'
                : 'Đợi một chút, góc bàn đang xuất hiện…'}
          </p>
          <span className="desk-message-count">{message.length}/500 ký tự</span>
        </div>
        {/* <p className="paper-message-help" id="paper-message-help">{message.length}/500 ký tự</p> */}
        {vietnameseKeyboard.failed && <p className="control-help">Chưa tải được bộ gõ trên máy. Bạn có thể nhập tiếng Việt trong ô lời nhắn.</p>}
        {/* <p>Một lời hẹn nhỏ, một niềm vui lớn.</p>
        {event.rsvpBeforeDate && (
          <p className="rsvp-deadline">
            Hạn hồi âm: trước ngày {formatEventDate(event.rsvpBeforeDate)}.
          </p>
        )}
        {event.allowPlusOne && (
          <p className="rsvp-policy">
            Bạn có thể đi cùng thêm người; hiện không giới hạn số lượng.
          </p>
        )}
        <span className="rsvp-badge">
          RSVP · {canConnect ? 'Phản hồi riêng' : 'Chưa khả dụng'}
        </span>
        <p className="control-help" id="rsvp-help">
          {help}
        </p> */}
      </div>
      <form
        className="rsvp-form"
        aria-describedby="rsvp-help rsvp-result"
        onSubmit={handleSubmit}
      >
        <h2 id="rsvp-title">
          Will you
          <br />
          <em>be there?</em>
        </h2>
        <p className="control-help" id="rsvp-help">{help}</p>
        <fieldset disabled={disabled}>
          <legend>Điền một chút thông tin để mình biết nha</legend>
          <div className="rsvp-options">
            {statuses.map((option) => (
              <label className="rsvp-option" key={option.value}>
                <input
                  type="radio"
                  name="status"
                  value={option.value}
                  checked={status === option.value}
                  onChange={() => {
                    setStatus(option.value)
                    setSaved(false)
                  }}
                  required
                />
                <span>
                  {option.label}
                  {/* <small lang="en">{option.description}</small> */}
                </span>
              </label>
            ))}
          </div>
          {/* {status === 'attending' && (
            <label className="party-size-label" htmlFor="rsvp-party-size">
              Tổng số người tham dự, tính cả bạn
              <input
                id="rsvp-party-size"
                name="partySize"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={partySize}
                onChange={(inputEvent) => {
                  const nextValue = inputEvent.currentTarget.valueAsNumber
                  setPartySize(
                    Number.isFinite(nextValue)
                      ? Math.max(1, Math.floor(nextValue))
                      : 1,
                  )
                  setSaved(false)
                }}
                required
              />
            </label>
          )} */}
          <div className="rsvp-mobile-message">
            <label className="message-label" htmlFor="rsvp-message">
              Gửi Hoàng một lời nhắn
            </label>
            <textarea
              ref={messageInput}
              id="rsvp-message"
              name="message"
              lang="vi"
              rows={4}
              maxLength={500}
              value={message}
              onChange={changeMessage}
              placeholder="Chỗ dành cho lời nhắn của bạn…"
              aria-describedby="message-help"
            />
            <p className="control-help" id="message-help">
              {message.length}/500 ký tự
            </p>
          </div>
          <button className="button button-solid" type="submit">
            {submitting
              ? 'Đang gửi…'
              : saved
                ? 'Cập nhật lời xác nhận'
                : 'Gửi lời xác nhận'}{' '}
            <span aria-hidden="true">↗</span>
          </button>
        </fieldset>
        <p
          className="rsvp-result"
          id="rsvp-result"
          role={saved || requestError ? 'status' : undefined}
          aria-live="polite"
        >
          {saved && 'Hoàng đã nhận được lời hồi âm của bạn. Cảm ơn bạn nhé!'}
          {requestError &&
            'Chưa thể lưu phản hồi lúc này. Vui lòng kiểm tra kết nối và thử lại.'}
        </p>
      </form>
    </section>
  )
}
