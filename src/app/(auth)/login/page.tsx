import { LoginForm } from '@/components/auth/LoginForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: '登录 - 宠物之家',
    description: '登录您的宠物之家账户，开始您的领养之旅',
}

export default function LoginPage() {
    return (
        <div className="space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    欢迎回来 👋
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    登录您的账户，继续您的领养之旅
                </p>
            </div>
            <LoginForm />
        </div>
    )
}
