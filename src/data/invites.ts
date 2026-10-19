import { invitationCopy } from './copy'

export type Invite = {
  slug: string
  name: string
  greeting: string
  relationshipLabel: string
  paragraph: string
  message: string
  enabled: boolean
  sample: boolean
}

// Phase 1 contains exactly one sample, not a recipient registry.
export const demoInvite: Invite = {
  slug: 'demo',
  name: 'Bạn Mẫu',
  greeting: 'Gửi Bạn Mẫu,',
  relationshipLabel: 'Khách minh họa',
  paragraph: invitationCopy.paragraph,
  message:
    'Có những điều mình muốn mang theo khi bước sang một chương mới: sự tò mò, lòng biết ơn, và những người khiến hành trình có ý nghĩa. Sẽ thật vui nếu có bạn ở đó, cùng mình lưu lại một khoảnh khắc nhỏ.',
  enabled: true,
  sample: true,
}

export const vietInvite: Invite = {
  slug: 'viet',
  name: 'Việt',
  greeting: 'Hello Việt,',
  relationshipLabel: 'Bạn bè',
  paragraph: invitationCopy.paragraph,
  message:
    'Việt ơi, mình luôn trân trọng sự nhiệt tình và nguồn năng lượng bạn mang đến trong những lần gặp nhau. Mình rất mong bạn có mặt để cùng chia sẻ niềm vui trong ngày tốt nghiệp này.',
  enabled: true,
  sample: true,
}

export const khiemInvite: Invite = {
  slug: 'khiem',
  name: 'Khiêm',
  greeting: 'Hello Khiêm,',
  relationshipLabel: 'Bạn bè',
  paragraph: invitationCopy.paragraph,
  message:
    'Khiêm ơi, cảm ơn bạn vì những cuộc trò chuyện và sự đồng hành trong chặng đường vừa qua. Sẽ thật vui nếu chúng ta có thể gặp nhau và lưu lại một tấm hình trong ngày đặc biệt này.',
  enabled: true,
  sample: true,
}

// Việt and Khiêm are fictional development records requested for isolation testing.
export const invites: readonly Invite[] = [demoInvite, vietInvite, khiemInvite]

export function getInvite(slug: string | undefined): Invite | undefined {
  return invites.find((invite) => invite.slug === slug && invite.enabled)
}
