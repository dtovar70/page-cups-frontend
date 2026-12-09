import { Check, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'

import { HighlightedText } from '@/components/shared/HighlightedText'
import { ProductMedia } from '@/components/shared/ProductMedia'
import { ButtonLink, Sticker } from '@/components/ui'
import { CONTAINER } from '@/constants/layout.constant'
import { ROUTES } from '@/constants/route.constant'
import { PALETTE } from '@/constants/theme.constant'
import { cn } from '@/utils/cn'
import { usePrefersReducedMotion } from '@/utils/hooks/useMediaQuery'
import { useSiteContent } from '@/utils/hooks/useSiteContent'

export function Hero() {
    const { home } = useSiteContent()
    const { main, bottomLeft, topRight } = home.heroImages
    const prefersReducedMotion = usePrefersReducedMotion()
    const entrance = prefersReducedMotion ? false : { opacity: 0, y: 24 }

    return (
        <section className="relative isolate overflow-hidden pt-12 pb-16 sm:pt-16 lg:pt-20 lg:pb-24">
            <div
                aria-hidden="true"
                className="absolute -top-24 -left-32 -z-10 size-96 rounded-full bg-blush-200 opacity-60 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="absolute top-32 -right-24 -z-10 size-96 rounded-full bg-sky-200 opacity-60 blur-3xl"
            />

            <div className={cn(CONTAINER, 'grid items-center gap-12 lg:grid-cols-2 lg:gap-8')}>
                <motion.div
                    initial={entrance}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="space-y-7"
                >
                    <Sticker tone="butter" rotation="right" className="inline-flex gap-1.5">
                        <Sparkles aria-hidden="true" className="size-4" />
                        {home.heroBadge}
                    </Sticker>

                    <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-balance text-ink uppercase sm:text-6xl lg:text-7xl">
                        <HighlightedText text={home.heroTitle} />
                    </h1>

                    <p className="max-w-lg text-lg text-ink-soft">{home.heroSubtitle}</p>

                    <div className="flex flex-wrap gap-3">
                        <ButtonLink to={ROUTES.catalog} size="lg">
                            {home.heroPrimaryCta}
                        </ButtonLink>
                        <ButtonLink to={ROUTES.contact} size="lg" variant="secondary">
                            {home.heroSecondaryCta}
                        </ButtonLink>
                    </div>

                    {home.heroFeatures.length > 0 ? (
                        <ul className="flex flex-wrap gap-x-6 gap-y-2">
                            {home.heroFeatures.map((feature, index) => (
                                <li
                                    key={`${index}-${feature}`}
                                    className="flex items-center gap-2 text-sm font-semibold text-ink-soft"
                                >
                                    <span className="flex size-5 items-center justify-center rounded-full bg-mint-200 text-ink">
                                        <Check aria-hidden="true" className="size-3" />
                                    </span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </motion.div>

                <motion.div
                    initial={entrance}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
                    className="relative mx-auto w-full max-w-md lg:max-w-lg"
                >
                    <div
                        className={cn(
                            'rounded-blob border border-line bg-surface/70 shadow-lift backdrop-blur-sm',
                            !main && 'p-6',
                        )}
                    >
                        <ProductMedia
                            category="mugs"
                            color={PALETTE.blush300}
                            printText="Café primero"
                            size="lg"
                            image={main ?? undefined}
                            loading="eager"
                            fetchPriority="high"
                            sizes="(min-width: 1024px) 32rem, (min-width: 640px) 28rem, 100vw"
                            className={main ? 'aspect-[6/5] rounded-[inherit]' : undefined}
                        />
                    </div>

                    <div
                        className={cn(
                            'absolute -bottom-8 -left-4 w-36 rounded-3xl border border-line bg-surface shadow-soft sm:w-44',
                            !bottomLeft && 'p-3',
                        )}
                    >
                        <ProductMedia
                            category="tees"
                            color={PALETTE.sky300}
                            printText="Modo finde"
                            size={bottomLeft ? 'md' : 'lg'}
                            image={bottomLeft ?? undefined}
                            loading="eager"
                            sizes="(min-width: 640px) 11rem, 9rem"
                            className={bottomLeft ? 'aspect-[6/5] rounded-[inherit]' : undefined}
                        />
                    </div>

                    <div
                        className={cn(
                            'absolute -top-6 -right-2 w-28 rounded-3xl border border-line bg-surface shadow-soft sm:w-32',
                            !topRight && 'p-3',
                        )}
                    >
                        <ProductMedia
                            category="keychains"
                            color={PALETTE.lilac400}
                            printText="Mi gente"
                            size={topRight ? 'md' : 'lg'}
                            image={topRight ?? undefined}
                            loading="eager"
                            sizes="(min-width: 640px) 8rem, 7rem"
                            className={topRight ? 'aspect-[6/5] rounded-[inherit]' : undefined}
                        />
                    </div>

                    <Sticker tone="blush" size="lg" className="absolute -top-4 left-4 shadow-lift">
                        ¡Nuevo!
                    </Sticker>
                    <Sticker
                        tone="sky"
                        rotation="right"
                        className="absolute right-2 -bottom-4 shadow-lift"
                    >
                        Hecho a mano
                    </Sticker>
                </motion.div>
            </div>
        </section>
    )
}
