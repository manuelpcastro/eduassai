import { useState } from 'react'
import { pictogramUrl } from '../lib/arasaac'
import { getPhoto } from '../lib/photos'
import type { Picture } from './types'

interface Props {
  picture: Picture
  className?: string
}

/** Shows a card picture. Decorative: the card's text says what it is. */
export function PictureView({ picture, className = '' }: Props) {
  switch (picture.kind) {
    case 'emoji':
      return <Emoji emoji={picture.emoji} className={className} />
    case 'arasaac':
      return <Pictogram id={picture.id} emoji={picture.emoji} className={className} />
    case 'photo': {
      const src = 'src' in picture ? picture.src : getPhoto(picture.photoId)
      // Photos stay on the device where they were added.
      if (!src) return <Emoji emoji="📷" className={`picture-missing ${className}`} />
      return <img className={`picture picture-photo ${className}`} src={src} alt="" />
    }
  }
}

function Emoji({ emoji, className }: { emoji: string; className: string }) {
  return (
    <span className={`picture picture-emoji ${className}`} aria-hidden="true">
      {emoji}
    </span>
  )
}

function Pictogram({ id, emoji, className }: { id: number; emoji?: string; className: string }) {
  const [failed, setFailed] = useState<number | null>(null)
  if (failed === id && emoji) return <Emoji emoji={emoji} className={className} />
  return <img className={`picture ${className}`} src={pictogramUrl(id)} alt="" onError={() => setFailed(id)} />
}
