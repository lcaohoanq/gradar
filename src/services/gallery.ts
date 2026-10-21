import { callRsvpRpc } from './rsvp'

export type GalleryCaption = { file_path: string; caption: string }

export function getGalleryCaptions() {
  return callRsvpRpc<GalleryCaption[]>('get_gallery_captions', {})
}

export function setGalleryCaption(accessToken: string, file: string, caption: string) {
  return callRsvpRpc<GalleryCaption[]>('set_gallery_caption', {
    p_access_token: accessToken, p_file_path: file, p_caption: caption,
  }).then(rows => {
    if (!rows[0]) throw new Error('GALLERY_EMPTY_RESPONSE')
    return rows[0]
  })
}
