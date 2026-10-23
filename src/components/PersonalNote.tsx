import { personalNoteCopy } from '../data/copy'

export default function PersonalNote() {
  return (
    <section
      className="personal-note section-space"
      id="personal-note"
      aria-label="Đôi lời từ mình"
    >
      <div className="closing-content">
        <div className="closing-note">
          {personalNoteCopy.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  )
}
