import { Moon, Sun } from 'lucide-react'

import { HeaderIconButton } from '@/components/layouts/HeaderIconButton'
import { useThemeStore } from '@/store/themeStore'

export function ThemeToggle({ className }: { className?: string }) {
    const isDark = useThemeStore((state) => state.theme === 'dark')
    const toggle = useThemeStore((state) => state.toggle)
    const label = isDark ? 'Activar modo claro' : 'Activar modo oscuro'
    const Icon = isDark ? Sun : Moon

    return (
        <HeaderIconButton
            label={label}
            title={label}
            className={className}
            onClick={(event) => {
                const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
                toggle({ x: left + width / 2, y: top + height / 2 })
            }}
            icon={<Icon aria-hidden="true" className="size-5" />}
        />
    )
}
