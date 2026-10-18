import { useParams } from 'react-router-dom'
import { getInvite } from '../data/invites'
import ScrapbookCover from '../components/ScrapbookCover'
import MemoryGallery from '../components/MemoryGallery'
import PersonalNote from '../components/PersonalNote'
import EventDetails from '../components/EventDetails'
import RSVPPreview from '../components/RSVPPreview'
import NotFoundPage from './NotFoundPage'
import { invitationCopy } from '../data/copy'
import useSectionPaging from '../hooks/useSectionPaging'

export default function InvitePage() {
  const { slug } = useParams()
  const invite = getInvite(slug)
  const pageRef = useSectionPaging(slug)
  if (!invite) return <NotFoundPage invitation />
  return (
    <div className="invite-page" ref={pageRef}>
      <ScrapbookCover invite={invite} />
      <MemoryGallery />
      {/* <PersonalNote invite={invite} /> */}
      <EventDetails />
      <RSVPPreview invite={invite} />
      <div className="closing section-space">
        {/* <span className="small-cross" aria-hidden="true">
          ✳
        </span> */}
        <p>
          For all that was.
          <br />
          <em>And all that’s next.</em>
        </p>
        <p className="closing-note">{invitationCopy.thankYou}</p>
        <span className="meta">
          Một lời cảm ơn, từ Hoàng · Nội dung dự thảo
        </span>
      </div>
    </div>
  )
}
