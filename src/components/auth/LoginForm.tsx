'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { login } from '@/lib/actions/auth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import Link from 'next/link'

function SubmitButton() {
    const { pending } = useFormStatus()

    return (
        <Button type="submit" className="w-full" isLoading={pending}>
            登录
        </Button>
    )
}

export function LoginForm() {
    const [error, setError] = useState<string | null>(null)

    async function clientAction(formData: FormData) {
        const result = await login(formData)
        if (result?.error) {
            setError(result.error)
        }
    }

    return (
        <form action={clientAction} className="space-y-6">
            {error && (
                <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 rounded-lg animate-fade-in">
                    {error}
                </div>
            )}

            <Input
                id="email"
                name="email"
                type="email"
                label="电子邮箱"
                placeholder="name@example.com"
                required
                autoComplete="email"
            />

            <div className="space-y-1">
                <Input
                    id="password"
                    name="password"
                    type="password"
                    label="密码"
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                />
                <div className="flex justify-end">
                    <Link
                        href="/forgot-password"
                        className="text-sm text-primary hover:text-primary-dark transition-colors"
                    >
                        忘记密码?
                    </Link>
                </div>
            </div>

            <SubmitButton />

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200 dark:border-gray-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white dark:bg-gray-900 text-gray-500">
                        或者
                    </span>
                </div>
            </div>

            <button
                type="button"
                className="w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-200 transition-all duration-200"
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                    />
                    <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                    />
                    <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        fill="#FBBC05"
                    />
                    <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                    />
                </svg>
                使用 Google 登录
            </button>

            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                还没有账号?{' '}
                <Link
                    href="/register"
                    className="font-medium text-primary hover:text-primary-dark transition-colors"
                >
                    立即注册
                </Link>
            </p>
        </form>
    )
}
