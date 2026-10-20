import FramerMoveableThumbnails from '@/components/ui/framer-moveable-thumbnails'

export default function MemoryGallery() {
  return (
    <section id="gallery" className="gallery section-space" aria-labelledby="gallery-title">
      <div className="section-heading">
        <div>
          {/* <p className="eyebrow">01 / Những điều giữ lại</p> */}
          {/* <h2 id="gallery-title">
            A few things
            <br />
            <em>worth keeping.</em>
          </h2> */}
        </div>
        {/* <p>
          Chỗ dành cho những tấm ảnh thật và câu chuyện của chúng mình. Hiện
          tại, đây là những hình ảnh mẫu để hình dung cuốn lưu trữ nhỏ này.
        </p> */}
      </div>
      <FramerMoveableThumbnails />
      {/* <p className="gallery-footnote meta">
        Ảnh minh họa · Kéo, vuốt hoặc chọn ảnh thu nhỏ để xem
      </p> */}
    </section>
  )
}
