import React, { ChangeEvent } from 'react'
import { compressFileToFile } from '../utils/imageOptimizer'

type Props = {
  onFileReady: (payload: { dataUrl: string, name: string }) => void
  maxWidth?: number
  maxHeight?: number
  quality?: number
}

// Photo uploader that compresses client-side before invoking onFileReady
export const PhotoUploaderWithCompression: React.FC<Props> = ({ onFileReady, maxWidth = 1600, maxHeight = 1600, quality = 0.75 }) => {
  const handleChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    // Simple guard against non-images
    if (!file.type.startsWith('image/')) return
    try {
      const compressed = await compressFileToFile(file, maxWidth, maxHeight, quality)
      // Convert to data URL for transport to API
      const reader = new FileReader()
      reader.onload = () => {
        onFileReady({ dataUrl: reader.result as string, name: file.name })
      }
      reader.readAsDataURL(compressed)
    } catch (err) {
      console.error('Image compression failed', err)
    }
    // reset input so same file can be re-uploaded if needed
    if (e.target) {
      e.target.value = ''
    }
  }

  return (
    <input
      type="file"
      accept="image/*"
      capture="environment"
      onChange={handleChange}
      aria-label="Upload photo (Camera)"
    />
  )
}

export default PhotoUploaderWithCompression
