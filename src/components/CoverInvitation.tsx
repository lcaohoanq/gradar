import type { Invite } from '../data/invites'

export default function CoverInvitation({ invite }: { invite: Invite }) {
  return <div className="invitation-copy">
    <h2>{invite.greeting}</h2>
    <p>{invite.message}</p>
  </div>
}
