import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: '页面未找到 - 宠爱有家',
}

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
            <div className="text-center max-w-md animate-fade-in">
                <div className="text-8xl mb-6">🐕</div>
                <h1 className="text-6xl font-bold gradient-text mb-4">404</h1>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                    页面走丢了
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                    这只小狗狗找不到您要的页面了，不如去看看其他可爱的宠物吧！
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/">
                        <Button>返回首页</Button>
                    </Link>
                    <Link href="/pets">
                        <Button variant="outline">浏览宠物</Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
