import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { getInvite, type Invite } from '../data/invites'
import ScrapbookCover from '../components/ScrapbookCover'
import MemoryGallery from '../components/MemoryGallery'
import EventDetails from '../components/EventDetails'
import RSVPPreview from '../components/RSVPPreview'
import NotFoundPage from './NotFoundPage'
import { invitationCopy } from '../data/copy'
import useSectionPaging from '../hooks/useSectionPaging'
import { getInvitation, rsvpConfigured } from '../services/rsvp'
import LoadingFallback from '../components/LoadingFallback'

export default function InvitePage() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const accessToken = params.get('key') ?? ''
  return <ResolvedInvite key={`${slug}:${accessToken}`} slug={slug} accessToken={accessToken} />
}

function ResolvedInvite({ slug, accessToken }: { slug?: string; accessToken: string }) {
  const localInvite = getInvite(slug)
  const needsLookup = !localInvite && Boolean(slug && accessToken && rsvpConfigured)
  const [remoteInvite, setRemoteInvite] = useState<Invite | null>(null)
  const [loading, setLoading] = useState(needsLookup)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const pageRef = useSectionPaging(loading ? undefined : slug)
  useEffect(() => {
    if (!needsLookup || !slug) return
    let cancelled = false
    getInvitation(slug, accessToken).then((row) => {
      if (cancelled || !row) return
      setRemoteInvite({
        slug: row.guest_slug, name: row.display_name, greeting: row.greeting,
        message: row.invitation_message, paragraph: invitationCopy.paragraph,
        relationshipLabel: 'Khách mời', enabled: true, sample: false,
      })
    }).catch(() => { if (!cancelled) setFailed(true) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [slug, accessToken, needsLookup, attempt])
  if (loading) return <LoadingFallback />
  if (failed) return <div className="route-state" role="alert">
    <p>Chưa thể tải lời mời. Bạn vui lòng thử lại.</p>
    <button className="button button-outline" onClick={() => {
      setFailed(false); setLoading(true); setAttempt(attempt + 1)
    }}>Thử lại</button>
  </div>
  const invite = localInvite ?? remoteInvite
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
        <img
          className="closing-signature"
          src="/signature.png"
          alt="Chữ ký Lưu Cao Hoàng"
          width={1536}
          height={1024}
          loading="lazy"
        />
      </div>
    </div>
  )
}
