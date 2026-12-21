import { DragEvent, useEffect, useRef, useState } from 'react'

import { uploadImage } from '@/lib/admin/client'
import { GalleryImage } from '@/lib/admin/types'

import { Alert, Button } from '../ui'
import * as S from './styles'

type GalleryEditorProps = {
  images: GalleryImage[]
  onChange: (update: (images: GalleryImage[]) => GalleryImage[]) => void
  onUploadingChange?: (uploading: boolean) => void
}

type Upload = { key: string; name: string; preview: string }

const MAX_SIZE = 20 * 1024 * 1024

export default function GalleryEditor({
  images,
  onChange,
  onUploadingChange
}: GalleryEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploads, setUploads] = useState<Upload[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)

  const isUploading = uploads.length > 0
  useEffect(() => {
    onUploadingChange?.(isUploading)
  }, [isUploading, onUploadingChange])

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? [])
    const valid = files.filter(
      (file) => file.type.startsWith('image/') && file.size <= MAX_SIZE
    )
    const rejected = files.filter((file) => !valid.includes(file))
    setErrors(
      rejected.map((file) => `${file.name}: envie imagens de até 20 MB`)
    )
    if (valid.length === 0) return

    const pending = valid.map((file) => ({
      file,
      key: `${file.name}-${file.lastModified}-${Math.random()}`,
      name: file.name,
      preview: URL.createObjectURL(file)
    }))
    setUploads((current) => [...current, ...pending])

    await Promise.all(
      pending.map(async ({ file, key, preview }) => {
        try {
          const image = await uploadImage(file)
          onChange((current) => [...current, image])
        } catch (err) {
          setErrors((current) => [
            ...current,
            `${file.name}: ${(err as Error).message}`
          ])
        } finally {
          URL.revokeObjectURL(preview)
          setUploads((current) =>
            current.filter((upload) => upload.key !== key)
          )
        }
      })
    )
  }

  function move(index: number, direction: -1 | 1) {
    onChange((current) => {
      const next = [...current]
      const [image] = next.splice(index, 1)
      next.splice(index + direction, 0, image)
      return next
    })
  }

  function remove(id: string) {
    onChange((current) => current.filter((image) => image.id !== id))
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    handleFiles(event.dataTransfer.files)
  }

  return (
    <S.Wrapper>
      <S.Grid>
        {images.map((image, index) => (
          <S.Item key={image.id}>
            <img
              src={image.url}
              alt={image.fileName || `Imagem ${index + 1}`}
              loading="lazy"
            />
            {index === 0 && <S.Cover>Capa</S.Cover>}
            <S.ItemActions>
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                aria-label="Mover para a esquerda"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === images.length - 1}
                aria-label="Mover para a direita"
              >
                →
              </button>
              <button
                type="button"
                onClick={() => remove(image.id)}
                aria-label="Remover imagem"
              >
                ✕
              </button>
            </S.ItemActions>
          </S.Item>
        ))}

        {uploads.map((upload) => (
          <S.Item key={upload.key} $uploading>
            <img src={upload.preview} alt={upload.name} />
            <S.Progress>Enviando…</S.Progress>
          </S.Item>
        ))}

        <S.DropZone
          type="button"
          $active={dragging}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <strong>+ Adicionar imagens</strong>
          <span>Clique ou arraste arquivos</span>
        </S.DropZone>
      </S.Grid>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          handleFiles(event.target.files)
          event.target.value = ''
        }}
      />

      {errors.length > 0 && (
        <Alert role="alert">
          {errors.map((error) => (
            <div key={error}>{error}</div>
          ))}
          <Button type="button" $variant="ghost" onClick={() => setErrors([])}>
            Fechar
          </Button>
        </Alert>
      )}
    </S.Wrapper>
  )
}
