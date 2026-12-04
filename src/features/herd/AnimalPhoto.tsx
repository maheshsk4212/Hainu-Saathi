import { PawPrint } from 'lucide-react'
import { useEffect, useState } from 'react'

/** An animal's photo from IndexedDB, or a placeholder. */
export function AnimalPhoto({ blob, size = 96 }: { blob?: Blob; size?: number }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!blob) return
    const u = URL.createObjectURL(blob)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- object URL must be made and revoked with the blob
    setUrl(u)
    return () => {
      URL.revokeObjectURL(u)
      setUrl(undefined)
    }
  }, [blob])
  return (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-card border border-border bg-background"
      style={{ width: size, height: size }}
    >
      {blob && url ? (
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : (
        <PawPrint aria-hidden size={size / 2.5} className="text-text-muted" />
      )}
    </div>
  )
}
