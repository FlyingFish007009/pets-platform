'use client'

import { cn } from '@/lib/utils/helpers'

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg'
    className?: string
    text?: string
}

const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
}

export function LoadingSpinner({ size = 'md', className, text }: LoadingSpinnerProps) {
    return (
        <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
            <div className={cn('animate-spin rounded-full border-2 border-gray-200 border-t-primary', sizeClasses[size])} />
            {text && <p className="text-sm text-gray-500 dark:text-gray-400">{text}</p>}
        </div>
    )
}

// 全屏加载
export function FullPageLoading({ text = '加载中...' }: { text?: string }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-gray-200 dark:border-gray-700" />
                    <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary animate-spin" />
                </div>
                <p className="text-lg font-medium text-gray-600 dark:text-gray-300">{text}</p>
            </div>
        </div>
    )
}

// 按钮内加载
export function ButtonLoading({ className }: { className?: string }) {
    return (
        <div className={cn('flex items-center justify-center gap-2', className)}>
            <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
            <span>处理中...</span>
        </div>
    )
}

// 内容区加载
export function ContentLoading({ text = '加载中...' }: { text?: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="relative">
                <div className="w-12 h-12 rounded-full bg-primary/20 animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl animate-bounce">🐾</span>
                </div>
            </div>
            <p className="text-gray-500 dark:text-gray-400">{text}</p>
        </div>
    )
}
