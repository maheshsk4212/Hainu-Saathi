/** Shrink a camera photo before storing it on the phone (max side `max` px, JPEG). */
export async function shrinkPhoto(file: Blob, max = 800, quality = 0.8): Promise<Blob> {
  if (typeof createImageBitmap === 'undefined') return file
  try {
    const img = await createImageBitmap(file)
    const scale = Math.min(1, max / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
    img.close()
    return await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', quality),
    )
  } catch {
    return file
  }
}
