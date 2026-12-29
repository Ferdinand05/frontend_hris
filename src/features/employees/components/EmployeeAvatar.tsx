import { useState } from 'react'
import { initials, resolveStorageUrl } from '@/lib/format'

interface EmployeeAvatarProps {
  name: string
  photoPath: string | null | undefined
  className: string
}

export function EmployeeAvatar({ name, photoPath, className }: EmployeeAvatarProps) {
  const [errorPath, setErrorPath] = useState<string | null>(null)
  const photoUrl = resolveStorageUrl(photoPath)
  const showPhoto = Boolean(photoUrl) && errorPath !== (photoPath ?? null)

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`}
    >
      {showPhoto && photoUrl ? (
        <img
          src={photoUrl}
          alt=""
          className="size-full object-cover"
          onError={() => setErrorPath(photoPath ?? null)}
        />
      ) : (
        initials(name)
      )}
    </span>
  )
}
