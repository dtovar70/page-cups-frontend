import { useId, useRef, useState, type ReactNode } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'

import { Alert, Button } from '@/components/ui'
import { cldUrl } from '@/utils/cloudinary'
import { cn } from '@/utils/cn'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

interface ImageUploadFieldProps {
    label: string
    previewUrl: string | null
    previewAlt?: string
    onSelect: (file: File) => void
    onRemove: () => void
    children?: ReactNode
    hint?: string
    disabled?: boolean
    isUploading?: boolean
    error?: string
}

export function ImageUploadField({
    label,
    previewUrl,
    previewAlt,
    onSelect,
    onRemove,
    children,
    hint,
    disabled = false,
    isUploading = false,
    error,
}: ImageUploadFieldProps) {
    const input = useRef<HTMLInputElement>(null)
    const headingId = useId()
    const [fileError, setFileError] = useState<string | null>(null)
    const [isDragOver, setIsDragOver] = useState(false)
    const message = fileError ?? error

    function selectFile(file: File | undefined) {
        if (disabled || !file) return
        if (!IMAGE_TYPES.includes(file.type)) {
            setFileError('Elige una imagen JPG, PNG o WEBP.')
            return
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setFileError('La imagen puede pesar como máximo 5 MB.')
            return
        }
        setFileError(null)
        onSelect(file)
    }

    return (
        <div
            role="group"
            aria-labelledby={headingId}
            onDragOver={(event) => {
                event.preventDefault()
                if (!disabled) setIsDragOver(true)
            }}
            onDragLeave={(event) => {
                if (
                    !(event.relatedTarget instanceof Node) ||
                    !event.currentTarget.contains(event.relatedTarget)
                ) {
                    setIsDragOver(false)
                }
            }}
            onDrop={(event) => {
                event.preventDefault()
                setIsDragOver(false)
                selectFile(event.dataTransfer.files[0])
            }}
            className={cn(
                'min-w-0 space-y-3 rounded-2xl border border-line bg-cream p-3',
                isDragOver && 'border-blush-400 bg-blush-100',
            )}
        >
            <p id={headingId} className="text-sm font-semibold text-ink">
                {label}
            </p>
            {hint ? <p className="text-sm text-ink-soft">{hint}</p> : null}
            <input
                ref={input}
                type="file"
                accept={IMAGE_TYPES.join(',')}
                hidden
                disabled={disabled}
                onChange={(event) => {
                    selectFile(event.target.files?.[0])
                    event.target.value = ''
                }}
            />
            {previewUrl ? (
                <>
                    <img
                        src={cldUrl(previewUrl, 480)}
                        alt={previewAlt || `Vista previa de ${label.toLowerCase()}`}
                        className="aspect-[6/5] w-full rounded-xl bg-surface object-contain"
                    />
                    {children}
                </>
            ) : (
                <p className="text-sm text-ink-soft">Se muestra la ilustración original.</p>
            )}
            <div className="flex flex-wrap gap-2">
                <Button
                    variant="secondary"
                    size="sm"
                    isLoading={isUploading}
                    disabled={disabled}
                    onClick={() => input.current?.click()}
                    leadingIcon={<ImagePlus aria-hidden="true" className="size-4" />}
                >
                    {isUploading ? 'Subiendo…' : previewUrl ? 'Reemplazar' : 'Subir imagen'}
                </Button>
                {previewUrl ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={() => {
                            setFileError(null)
                            onRemove()
                        }}
                        leadingIcon={<Trash2 aria-hidden="true" className="size-4" />}
                    >
                        Quitar
                    </Button>
                ) : null}
            </div>
            {message ? <Alert>{message}</Alert> : null}
        </div>
    )
}
