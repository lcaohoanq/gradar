import {
  archive,
  event,
  formatEventDate,
  formatEventTime,
  formatGuestLimit,
  unconfirmed,
} from '../data/event'
import {
  createGoogleCalendarUrl,
} from '../services/calendar'

export default function EventDetails() {
  const googleCalendarUrl = createGoogleCalendarUrl(event, archive)
  const details = [
    // ['Tên buổi lễ', event.title],
    // ['Người tốt nghiệp', archive.fullName],
    // ['Trường / đơn vị tổ chức', event.organizer],
    ['Ngày', formatEventDate(event.date)],
    ['Giờ bắt đầu', formatEventTime(event.startTime)],
    ['Giờ kết thúc', formatEventTime(event.endTime)],
    // ['Múi giờ', event.timezone],
    ['Địa điểm', event.venue],
    ['Địa chỉ', event.address],
    ['Hướng dẫn đến nơi / gửi xe', event.arrivalNotes],
    // ['Trang phục & lưu ý', event.practicalNotes],
    // [
    //   'Đi cùng người thân / bạn bè',
    //   event.allowPlusOne === null
    //     ? null
    //     : event.allowPlusOne
    //       ? 'Được phép'
    //       : 'Không áp dụng',
    // ],
    // [
    //   'Số khách tối đa',
    //   formatGuestLimit(event.allowPlusOne, event.maxGuestCount),
    // ],
    // [
    //   'Hạn hồi âm',
    //   event.rsvpBeforeDate
    //     ? `Trước ngày ${formatEventDate(event.rsvpBeforeDate)}`
    //     : null,
    // ],
  ]
  return (
    <section
      className="event-details section-space"
      id="event-details"
      tabIndex={-1}
      aria-labelledby="event-title"
    >
      <div className="event-intro">
        <p className="eyebrow">03 / Ngày gặp nhau</p>
        <h2 id="event-title">
          Save a little
          <br />
          <em>space for this.</em>
        </h2>
        {/* <p>
          {archive.fullName} · {archive.handle}
          <br />
          {event.organizer}
          <br />
          Ngày {formatEventDate(event.date)} ·{' '}
          {formatEventTime(event.startTime)}–{formatEventTime(event.endTime)} ·{' '}
          {event.timezone}
        </p>
        <div className="event-status">
          <span className="preview-dot" aria-hidden="true" />
          Thông tin thời gian đã được cập nhật
        </div> */}
      </div>
      <div className="event-content">
        <dl className="event-list">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || unconfirmed}</dd>
            </div>
          ))}
        </dl>
        <div className="event-actions">
          {googleCalendarUrl ? (
            <a
              className="button button-outline"
              href={googleCalendarUrl}
              target="_blank"
              rel="noreferrer"
              aria-describedby="calendar-help"
            >
              Thêm vào lịch <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button
              className="button button-outline"
              type="button"
              disabled
              aria-describedby="calendar-help"
            >
              Thêm vào lịch <span aria-hidden="true">↗</span>
            </button>
          )}
          {event.directionsUrl ? (
            <a
              className="button button-outline"
              href={event.directionsUrl}
              target="_blank"
              rel="noreferrer"
              aria-describedby="directions-help"
            >
              Xem đường đi <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button
              className="button button-outline"
              type="button"
              disabled
              aria-describedby="directions-help"
            >
              Xem đường đi <span aria-hidden="true">↗</span>
            </button>
          )}
        </div>
        {/* <p className="control-help" id="calendar-help">
          Mở sẵn sự kiện 09h00–12h00 GMT+7; bạn chỉ cần kiểm tra và bấm Lưu.
        </p>
        <p className="control-help" id="directions-help">
          {event.directionsUrl
            ? 'Mở địa điểm đã cung cấp trên Google Maps trong một tab mới.'
            : 'Đường dẫn bản đồ chưa được xác nhận.'}
        </p> */}
      </div>
    </section>
  )
}
