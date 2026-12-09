import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import type { Category } from '@/@types/product'
import { ProductMedia } from '@/components/shared/ProductMedia'
import { Badge, Card } from '@/components/ui'
import { categoryPath } from '@/constants/route.constant'
import { cn } from '@/utils/cn'

export interface CategoryCardProps {
    category: Category
}

export function CategoryCard({ category }: CategoryCardProps) {
    const image = category.imageUrl ? { url: category.imageUrl } : undefined

    return (
        <Card
            tone="cream"
            interactive
            padding="none"
            className="group relative flex h-full flex-col overflow-hidden"
        >
            <div
                className={cn(
                    'flex items-center justify-center bg-surface/70',
                    !image && 'px-6 py-8',
                )}
            >
                <ProductMedia
                    category={category.slug}
                    color={category.colorHex}
                    accentColor={category.colorHex}
                    printText={category.name}
                    size={image ? 'lg' : 'md'}
                    image={image}
                    sizes="(min-width: 1440px) 26rem, (min-width: 768px) 33vw, 100vw"
                    className={
                        image
                            ? 'aspect-auto h-66 rounded-none'
                            : 'transition-transform duration-300 group-hover:-rotate-3 motion-reduce:transform-none'
                    }
                />
            </div>

            <div className="flex flex-1 flex-col gap-3 p-6">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-2xl text-ink">
                        <Link
                            to={categoryPath(category.slug)}
                            className="rounded-sm after:absolute after:inset-0 after:content-['']"
                        >
                            {category.name}
                        </Link>
                    </h3>
                    <ArrowUpRight
                        aria-hidden="true"
                        className="size-5 shrink-0 text-blush-500 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transform-none"
                    />
                </div>

                <p className="text-sm font-semibold text-blush-700">{category.tagline}</p>
                <p className="text-sm text-ink-soft">{category.description}</p>

                <Badge tone="neutral" size="sm" className="mt-auto self-start">
                    {category.productCount} diseños listos
                </Badge>
            </div>
        </Card>
    )
}
