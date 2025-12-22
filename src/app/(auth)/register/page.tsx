import { RegisterForm } from '@/components/auth/RegisterForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: '注册 - 宠物之家',
    description: '创建您的宠物之家账户，开始您的领养之旅',
}

export default function RegisterPage() {
    return (
        <div className="space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    创建账户 🎉
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    加入我们，给一个小生命一个温暖的家
                </p>
            </div>
            <RegisterForm />
        </div>
    )
}
