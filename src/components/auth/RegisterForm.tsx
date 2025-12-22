'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { signup } from '@/lib/actions/auth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import Link from 'next/link'

function SubmitButton() {
    const { pending } = useFormStatus()

    return (
        <Button type="submit" className="w-full" isLoading={pending}>
            创建账号
        </Button>
    )
}

export function RegisterForm() {
    const [error, setError] = useState<string | null>(null)

    async function clientAction(formData: FormData) {
        const result = await signup(formData)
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
                id="fullName"
                name="fullName"
                type="text"
                label="您的称呼"
                placeholder="我们将这样称呼您"
                required
            />

            <Input
                id="email"
                name="email"
                type="email"
                label="电子邮箱"
                placeholder="name@example.com"
                required
                autoComplete="email"
            />

            <Input
                id="password"
                name="password"
                type="password"
                label="设置密码"
                placeholder="至少6位字符"
                required
                minLength={6}
                autoComplete="new-password"
            />

            <SubmitButton />

            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                已有账号?{' '}
                <Link
                    href="/login"
                    className="font-medium text-primary hover:text-primary-dark transition-colors"
                >
                    直接登录
                </Link>
            </p>
        </form>
    )
}
