import { photos } from '../data/photos'
import SamplePhoto from './SamplePhoto'

export default function MemoryGallery() {
  return (
    <section className="gallery section-space" aria-labelledby="gallery-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">01 / Những điều giữ lại</p>
          <h2 id="gallery-title">
            A few things
            <br />
            <em>worth keeping.</em>
          </h2>
        </div>
        <p>
          Chỗ dành cho những tấm ảnh thật và câu chuyện của chúng mình. Hiện
          tại, đây là những hình ảnh mẫu để hình dung cuốn lưu trữ nhỏ này.
        </p>
      </div>
      <div className="gallery-grid">
        <SamplePhoto photo={photos[1]} number="02" />
        <SamplePhoto photo={photos[2]} number="03" />
      </div>
      <p className="gallery-footnote meta">
        Ảnh minh họa · Chưa có ảnh kỷ niệm cá nhân · Chưa hỗ trợ phóng to
      </p>
    </section>
  )
}
