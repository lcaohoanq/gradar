import { archive, event, formatEventDate, formatEventTime } from '../data/event'
import { createGoogleCalendarUrl } from '../services/calendar'

export default function EventDetails() {
  const calendarUrl = createGoogleCalendarUrl(event, archive)
  return <section className="cover-event-details" id="event-details" tabIndex={-1} aria-label="Thông tin buổi lễ">
    <dl>
      <div><dt>Ngày & giờ</dt><dd>{formatEventDate(event.date)} · {formatEventTime(event.startTime)}–{formatEventTime(event.endTime)}</dd></div>
      <div><dt>Địa điểm</dt><dd>{event.venue}<span className="cover-event-address">{event.address}</span></dd></div>
      {event.arrivalNotes && <div><dt>Đến nơi & gửi xe</dt><dd>{event.arrivalNotes}</dd></div>}
    </dl>
    <div className="cover-event-actions">
      {calendarUrl && <a className="text-link" href={calendarUrl} target="_blank" rel="noreferrer">Thêm vào lịch <span aria-hidden="true">↗</span></a>}
      {event.directionsUrl && <a className="text-link" href={event.directionsUrl} target="_blank" rel="noreferrer">Xem đường đi <span aria-hidden="true">↗</span></a>}
    </div>
  </section>
}
