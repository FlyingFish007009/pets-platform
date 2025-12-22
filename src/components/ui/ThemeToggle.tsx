'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils/helpers'

type Theme = 'light' | 'dark' | 'system'

export function ThemeToggle() {
    const [theme, setTheme] = useState<Theme>('system')
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        const savedTheme = localStorage.getItem('theme') as Theme | null
        if (savedTheme) {
            setTheme(savedTheme)
            applyTheme(savedTheme)
        }
    }, [])

    const applyTheme = (newTheme: Theme) => {
        const root = document.documentElement

        if (newTheme === 'system') {
            root.removeAttribute('data-theme')
            root.classList.remove('dark', 'light')
        } else if (newTheme === 'dark') {
            root.setAttribute('data-theme', 'dark')
            root.classList.add('dark')
            root.classList.remove('light')
        } else {
            root.setAttribute('data-theme', 'light')
            root.classList.add('light')
            root.classList.remove('dark')
        }
    }

    const toggleTheme = () => {
        const nextTheme: Theme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
        setTheme(nextTheme)
        localStorage.setItem('theme', nextTheme)
        applyTheme(nextTheme)
    }

    // 避免 hydration 不匹配
    if (!mounted) {
        return (
            <button className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 w-10 h-10" />
        )
    }

    return (
        <button
            onClick={toggleTheme}
            className={cn(
                'p-2 rounded-lg bg-gray-100 dark:bg-gray-800',
                'hover:bg-gray-200 dark:hover:bg-gray-700',
                'transition-colors duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary/50'
            )}
            title={theme === 'light' ? '亮色模式' : theme === 'dark' ? '暗色模式' : '跟随系统'}
        >
            {theme === 'light' && (
                <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
            )}
            {theme === 'dark' && (
                <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
            )}
            {theme === 'system' && (
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
            )}
        </button>
    )
}
