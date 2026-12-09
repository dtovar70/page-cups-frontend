import { useId, useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'

import type { HeroImage } from '@/@types/content'
import { Alert, Button, Input } from '@/components/ui'
import { cldUrl } from '@/utils/cloudinary'
import { cn } from '@/utils/cn'
import { CONTENT_LIMITS } from '@/views/admin/content/schema/content.schema'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

interface HeroImageFieldProps {
    label: string
    value: HeroImage | null
    onChange: (value: HeroImage | null) => void
    onUpload: (file: File) => void
    disabled: boolean
    isUploading: boolean
    error?: string
    altError?: string
}

export function HeroImageField({
    label,
    value,
    onChange,
    onUpload,
    disabled,
    isUploading,
    error,
    altError,
}: HeroImageFieldProps) {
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
        onUpload(file)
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
            {value ? (
                <>
                    <img
                        src={cldUrl(value.url, 480)}
                        alt={value.alt || `Vista previa de ${label.toLowerCase()}`}
                        className="aspect-[6/5] w-full rounded-xl bg-surface object-contain"
                    />
                    <Input
                        label="Texto alternativo"
                        optional
                        value={value.alt}
                        disabled={disabled}
                        maxLength={CONTENT_LIMITS.imageAlt}
                        error={altError}
                        onChange={(event) => onChange({ ...value, alt: event.target.value })}
                    />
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
                    {isUploading ? 'Subiendo…' : value ? 'Reemplazar' : 'Subir imagen'}
                </Button>
                {value ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={() => {
                            setFileError(null)
                            onChange(null)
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
