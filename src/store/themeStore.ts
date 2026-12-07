import { flushSync } from 'react-dom'
import { create } from 'zustand'

const themeColors = { light: '#fff9fb', dark: '#1b1520' } as const
type Theme = keyof typeof themeColors

interface ThemeState {
    theme: Theme
    toggle: (origin: { x: number; y: number }) => void
}

let activeTransition: ViewTransition | undefined

export const useThemeStore = create<ThemeState>()((set, get) => ({
    theme: 'light',
    toggle: ({ x, y }) => {
        const theme = get().theme === 'light' ? 'dark' : 'light'
        const root = document.documentElement
        if (activeTransition) return
        const commit = () => {
            root.dataset.theme = theme
            document
                .querySelector('meta[name="theme-color"]')
                ?.setAttribute('content', themeColors[theme])
            document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme)
            flushSync(() => set({ theme }))
        }

        if (
            !document.startViewTransition ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            commit()
            return
        }

        const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
        )
        root.style.setProperty('--theme-reveal-x', `${x}px`)
        root.style.setProperty('--theme-reveal-y', `${y}px`)
        root.style.setProperty('--theme-reveal-radius', `${radius}px`)
        root.dataset.themeRevealing = ''
        const transition = document.startViewTransition(commit)
        activeTransition = transition
        const cleanUp = () => {
            activeTransition = undefined
            delete root.dataset.themeRevealing
            root.style.removeProperty('--theme-reveal-x')
            root.style.removeProperty('--theme-reveal-y')
            root.style.removeProperty('--theme-reveal-radius')
        }
        void transition.ready.catch(() => undefined)
        void transition.finished.then(cleanUp, cleanUp)
    },
}))
