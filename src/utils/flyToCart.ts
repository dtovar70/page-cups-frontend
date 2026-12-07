export const FLY_LAYER_ID = 'fly-to-cart-layer'
export const CART_STATUS_ID = 'cart-add-status'

const flights = new Map<Animation, HTMLElement>()

export function cancelCartFlights() {
    for (const [animation, node] of flights) {
        animation.cancel()
        node.remove()
    }
    flights.clear()
}

function isOnScreen(rect: DOMRect) {
    const width = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)
    const height = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
    return width > 0 && height > 0 && width * height >= rect.width * rect.height * 0.4
}

function cloneImage(media: Element) {
    if (media instanceof HTMLImageElement) {
        if (!media.complete || !media.naturalWidth) return null
        // Adding a design releases its draft URL. Keep the rendered pixels until landing.
        if (media.src.startsWith('blob:')) {
            const canvas = document.createElement('canvas')
            const scale = Math.min(1, 480 / Math.max(media.naturalWidth, media.naturalHeight))
            canvas.width = Math.max(1, Math.round(media.naturalWidth * scale))
            canvas.height = Math.max(1, Math.round(media.naturalHeight * scale))
            const context = canvas.getContext('2d')
            if (!context) return null
            context.drawImage(media, 0, 0, canvas.width, canvas.height)
            canvas.className = 'size-full object-contain'
            return canvas
        }
        const image = new Image()
        image.referrerPolicy = media.referrerPolicy
        image.src = media.currentSrc || media.src
        image.alt = ''
        image.className = 'size-full object-contain'
        return image
    }

    const copy = media.cloneNode(true) as SVGElement
    copy.setAttribute('class', 'size-full')
    return copy
}

interface FlyToCartOptions {
    trigger: HTMLButtonElement
    productId: string
    productName: string
    cartCount: number
    designPreview?: string
    onLand?: () => void
}

/** The cart updates independently of this effect. Only the drawer waits for the landing. */
export function flyToCart({
    trigger,
    productId,
    productName,
    cartCount,
    designPreview,
    onLand,
}: FlyToCartOptions) {
    const status = document.getElementById(CART_STATUS_ID)
    if (status) {
        status.textContent = `Agregado al carrito: ${productName}. Artículos en el carrito: ${cartCount}.`
    }

    const host = document.getElementById(FLY_LAYER_ID)
    const target = document.querySelector<HTMLButtonElement>('[data-cart-target]')
    const targetRect = target?.getBoundingClientRect()
    if (
        !host ||
        !target ||
        !targetRect ||
        !isOnScreen(targetRect) ||
        !host.animate ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        onLand?.()
        return
    }

    const scope = trigger.closest('[data-cart-scope]')
    const gallery = document.querySelector(`[data-cart-gallery="${CSS.escape(productId)}"]`)
    const media = designPreview
        ? document.querySelector('[data-cart-design-preview]')
        : (scope ?? gallery)?.querySelector('[data-cart-image]')
    const mediaRect = media?.getBoundingClientRect()
    const fromMedia = mediaRect && isOnScreen(mediaRect)
    const start = fromMedia ? mediaRect : trigger.getBoundingClientRect()
    const size = fromMedia ? Math.min(start.width, start.height, 240) : 52
    const x = start.left + start.width / 2
    const y = start.top + start.height / 2
    const dx = targetRect.left + targetRect.width / 2 - x
    const dy = targetRect.top + targetRect.height / 2 - y
    const arc = Math.min(115, Math.max(0, y - 24), Math.hypot(dx, dy) / 3)

    const node = document.createElement('div')
    node.className =
        'absolute grid place-items-center overflow-hidden rounded-2xl border border-line bg-surface p-1 shadow-lift'
    Object.assign(node.style, {
        left: `${x - size / 2}px`,
        top: `${y - size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
    })
    const picture = media ? cloneImage(media) : null
    if (picture) {
        node.append(picture)
    } else if (designPreview) {
        const image = new Image()
        image.referrerPolicy = 'no-referrer'
        image.src = designPreview
        image.alt = ''
        image.className = 'size-full object-contain'
        node.append(image)
    } else {
        const icon = target.querySelector('[data-cart-icon]')?.cloneNode(true)
        if (icon) node.append(icon)
    }
    host.append(node)

    const animation = node.animate(
        Array.from({ length: 17 }, (_, index) => {
            const progress = index / 16
            const scale = 1 - progress * (1 - 20 / size)
            return {
                transform: `translate(${dx * progress}px, ${dy * progress - 4 * arc * progress * (1 - progress)}px) scale(${scale})`,
                borderRadius: `${16 + progress * (size / 2 - 16)}px`,
            }
        }),
        {
            duration: Math.min(1050, 650 + Math.hypot(dx, dy) * 0.45),
            easing: 'cubic-bezier(.45,.05,.25,1)',
            fill: 'forwards',
        },
    )
    flights.set(animation, node)

    const remove = () => {
        flights.delete(animation)
        node.remove()
    }
    void animation.finished.then(() => {
        remove()
        if (!target.isConnected) return
        target.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }],
            { duration: 300, easing: 'ease-out' },
        )
        onLand?.()
    }, remove)
}
