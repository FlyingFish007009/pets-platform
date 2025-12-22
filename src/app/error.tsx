'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/Button'

interface ErrorPageProps {
    error: Error & { digest?: string }
    reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
    useEffect(() => {
        // 可以在这里记录错误到错误追踪服务
        console.error('页面错误:', error)
    }, [error])

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
            <div className="text-center max-w-md animate-fade-in">
                <div className="text-8xl mb-6">😿</div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                    哎呀，出错了
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                    页面遇到了一些问题，请稍后再试。如果问题持续存在，请联系我们。
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button onClick={reset}>
                        重试
                    </Button>
                    <Button variant="outline" onClick={() => window.location.href = '/'}>
                        返回首页
                    </Button>
                </div>
                {process.env.NODE_ENV === 'development' && error.message && (
                    <details className="mt-8 text-left p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
                        <summary className="text-red-600 dark:text-red-400 cursor-pointer font-medium">
                            错误详情 (仅开发环境)
                        </summary>
                        <pre className="mt-2 text-sm text-red-500 overflow-auto">
                            {error.message}
                        </pre>
                    </details>
                )}
            </div>
        </div>
    )
}
