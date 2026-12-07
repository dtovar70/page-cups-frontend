import type { CategorySlug } from '@/@types/product'
import { ProductIllustration } from '@/components/shared/ProductIllustration'
import { cldSrcSet, cldUrl } from '@/utils/cloudinary'
import { cn } from '@/utils/cn'

type PhotoSize = 'sm' | 'md' | 'lg'

/**
 * Candidate widths (for `srcSet`) and the default `sizes` of each slot. Phones with 2-3x screens
 * pick the larger candidates; nothing ever downloads the full-size upload.
 */
const RESPONSIVE: Record<PhotoSize, { widths: number[]; sizes: string }> = {
    sm: { widths: [64, 128, 192], sizes: '64px' },
    md: { widths: [240, 360, 480, 720], sizes: '240px' },
    lg: { widths: [400, 640, 800, 1200], sizes: '(min-width: 640px) 24rem, 100vw' },
}

const PHOTO_FRAME: Record<PhotoSize, string> = {
    sm: 'max-w-16 rounded-xl p-1.5',
    md: 'rounded-xl p-[5%]',
    lg: 'rounded-2xl p-[4%]',
}

const BACKDROP_WIDTH = 64

export interface ProductMediaImage {
    url: string
    alt?: string | null
}

export interface ProductMediaProps {
    category: CategorySlug
    color: string
    printText: string
    /** Category color, used to tint the generic illustration (see `ProductIllustration`). */
    accentColor?: string
    /** Uploaded photo; when missing, the generated illustration is drawn instead. */
    image?: ProductMediaImage
    /** Accessible name for the photo when it has no `alt` of its own. */
    fallbackAlt?: string
    size?: PhotoSize
    className?: string
    loading?: 'eager' | 'lazy'
    /** `sizes` of the photo when its slot is not the size variant's default width. */
    sizes?: string
    /** Hint for the most important photo of the page (the gallery's main image). */
    fetchPriority?: 'high' | 'low' | 'auto'
}

/** The whole photo over an enlarged, blurred copy of itself. Small thumbnails use the plate. */
export function ProductMedia({
    category,
    color,
    printText,
    accentColor,
    image,
    fallbackAlt,
    size = 'md',
    className,
    loading = 'lazy',
    sizes,
    fetchPriority,
}: ProductMediaProps) {
    if (!image) {
        return (
            <ProductIllustration
                category={category}
                color={color}
                printText={printText}
                accentColor={accentColor}
                size={size}
                className={className}
            />
        )
    }

    const responsive = RESPONSIVE[size]
    const srcSet = cldSrcSet(image.url, responsive.widths)
    const hasBackdrop = size !== 'sm'

    return (
        <div
            className={cn(
                'product-plate relative flex aspect-square w-full items-center justify-center overflow-hidden',
                PHOTO_FRAME[size],
                className,
            )}
        >
            {hasBackdrop ? (
                <img
                    src={cldUrl(image.url, BACKDROP_WIDTH)}
                    alt=""
                    aria-hidden="true"
                    loading={loading}
                    decoding="async"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 size-full scale-125 object-cover blur-2xl brightness-[0.87] select-none"
                />
            ) : null}
            <img
                data-cart-image=""
                src={cldUrl(image.url, responsive.widths.at(-1) ?? 800)}
                srcSet={srcSet}
                sizes={srcSet ? (sizes ?? responsive.sizes) : undefined}
                alt={image.alt || fallbackAlt || ''}
                loading={loading}
                fetchPriority={fetchPriority}
                decoding="async"
                draggable={false}
                className={cn(
                    'relative select-none',
                    hasBackdrop
                        ? cn(
                              'h-auto max-h-full w-auto max-w-full object-contain shadow-[0_14px_36px_-10px_rgb(0_0_0/0.5)]',
                              size === 'md' ? 'rounded-xl' : 'rounded-2xl',
                          )
                        : 'size-full object-contain mix-blend-multiply',
                )}
            />
        </div>
    )
}
