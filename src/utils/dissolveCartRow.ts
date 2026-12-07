import { flushSync } from 'react-dom'

const DURATION = 520
const STRIPS = 10
const PARTICLES = 36
const rowTransitions = new WeakMap<Element, Animation>()

function snapshotRow(row: HTMLLIElement, panel: HTMLElement, viewport: HTMLElement) {
    const panelBounds = panel.getBoundingClientRect()
    const viewportBounds = viewport.getBoundingClientRect()
    const bounds = row.getBoundingClientRect()
    const x = bounds.left - viewportBounds.left
    const y = bounds.top - viewportBounds.top
    const layer = document.createElement('div')
    layer.dataset.cartDissolve = ''
    layer.setAttribute('aria-hidden', 'true')
    layer.inert = true
    layer.className = 'pointer-events-none absolute z-20 overflow-hidden'
    Object.assign(layer.style, {
        left: `${viewportBounds.left - panelBounds.left}px`,
        top: `${viewportBounds.top - panelBounds.top}px`,
        width: `${viewportBounds.width}px`,
        height: `${viewportBounds.height}px`,
    })
    panel.append(layer)

    const animations: Animation[] = []
    for (let index = 0; index < STRIPS; index++) {
        const slice = row.cloneNode(true) as HTMLLIElement
        // Each strip contains the same row, clipped to its own band before it moves.
        Object.assign(slice.style, {
            position: 'absolute',
            left: `${x}px`,
            top: `${y}px`,
            width: `${bounds.width}px`,
            height: `${bounds.height}px`,
            clipPath: `inset(${(index / STRIPS) * 100}% 0 ${(1 - (index + 1) / STRIPS) * 100}% 0)`,
        })
        layer.append(slice)

        const delay = Math.random() * 90
        const drift = 16 + Math.random() * 34
        animations.push(
            slice.animate(
                [
                    { opacity: 1, filter: 'blur(0)', transform: 'translate(0, 0)' },
                    { opacity: 0.52, filter: 'blur(1.5px)', offset: 0.36 },
                    {
                        opacity: 0,
                        filter: 'blur(5px)',
                        transform: `translate(${drift}px, ${-8 - index * 2}px)`,
                    },
                ],
                { duration: DURATION - delay, delay, easing: 'ease-out', fill: 'both' },
            ),
        )
    }

    const sources = Array.from(
        row.querySelectorAll('img, svg[data-cart-image], a, p, button, span.font-semibold'),
    )
        .map((element) => element.getBoundingClientRect())
        .filter((rect) => rect.width > 0 && rect.height > 0)
    if (!sources.length) sources.push(bounds)

    for (let index = 0; index < PARTICLES; index++) {
        const area = sources[index % sources.length] ?? bounds
        const particle = document.createElement('span')
        const color = index % 3 === 0 ? 'text-ink-soft' : 'text-blush-400'
        particle.className = `absolute rounded-full bg-current ${color}`
        const size = 1.5 + Math.random() * 3
        Object.assign(particle.style, {
            left: `${area.left - viewportBounds.left + Math.random() * area.width}px`,
            top: `${area.top - viewportBounds.top + Math.random() * area.height}px`,
            width: `${size}px`,
            height: `${size}px`,
        })
        layer.append(particle)

        const delay = 25 + Math.random() * 125
        animations.push(
            particle.animate(
                [
                    { opacity: 0, transform: 'translate(0, 0) scale(1)' },
                    { opacity: 0.85, offset: 0.15 },
                    {
                        opacity: 0,
                        transform: `translate(${12 + Math.random() * 45}px, ${-14 - Math.random() * 30}px) scale(0.25)`,
                        filter: 'blur(2px)',
                    },
                ],
                { duration: DURATION - delay, delay, easing: 'ease-out', fill: 'both' },
            ),
        )
    }

    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
        layer.remove()
    })
}

/** Removes the cart entry immediately while its visual fragments disperse over the list. */
export function dissolveCartRow(button: HTMLButtonElement, remove: () => void) {
    const row = button.closest('li')
    const list = row?.parentElement
    const viewport = list?.parentElement
    const panel = button.closest<HTMLElement>('[role="dialog"]')
    const hadFocus = document.activeElement === button
    const canAnimate =
        row &&
        list &&
        viewport &&
        panel &&
        typeof row.animate === 'function' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!canAnimate) {
        remove()
        if (hadFocus) panel?.focus({ preventScroll: true })
        return
    }

    const siblings = Array.from(list.children)
        .filter((element) => element !== row)
        .map((element) => ({ element, top: element.getBoundingClientRect().top }))
    for (const { element } of siblings) rowTransitions.get(element)?.cancel()
    snapshotRow(row, panel, viewport)
    flushSync(remove)

    for (const { element, top } of siblings) {
        if (!element.isConnected) continue
        const offset = top - element.getBoundingClientRect().top
        if (!offset) continue
        const transition = element.animate([{ translate: `0 ${offset}px` }, { translate: '0 0' }], {
            delay: 140,
            duration: 310,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
        })
        rowTransitions.set(element, transition)
    }
    if (hadFocus) panel.focus({ preventScroll: true })
}
