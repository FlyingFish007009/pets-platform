import { notFound, redirect } from 'next/navigation'
import { getPetById } from '@/lib/actions/pets'
import { ApplicationForm } from '@/components/forms/ApplicationForm'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Metadata } from 'next'

interface ApplyPageProps {
    params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ApplyPageProps): Promise<Metadata> {
    const { id } = await params
    const pet = await getPetById(id)

    if (!pet) {
        return { title: '宠物未找到 - 宠爱有家' }
    }

    return {
        title: `申请领养 ${pet.name} - 宠爱有家`,
        description: `申请领养 ${pet.name}，给它一个温暖的家`,
    }
}

export default async function ApplyPage({ params }: ApplyPageProps) {
    const { id } = await params

    // 检查登录状态
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect(`/login?next=/pets/${id}/apply`)
    }

    const pet = await getPetById(id)

    if (!pet) {
        notFound()
    }

    if (pet.status !== 'available') {
        return (
            <div className="py-16">
                <div className="max-w-lg mx-auto px-4 text-center">
                    <div className="text-6xl mb-4">😢</div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        无法申请
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {pet.status === 'pending' ? '这只宠物已有人在申请中' : '这只宠物已被领养'}
                    </p>
                    <Link href="/pets">
                        <button className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors">
                            浏览其他宠物
                        </button>
                    </Link>
                </div>
            </div>
        )
    }

    if (user.id === pet.publisher_id) {
        return (
            <div className="py-16">
                <div className="max-w-lg mx-auto px-4 text-center">
                    <div className="text-6xl mb-4">🤔</div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        这是您发布的宠物
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        您不能申请领养自己发布的宠物
                    </p>
                    <Link href={`/pets/${pet.id}`}>
                        <button className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors">
                            返回宠物详情
                        </button>
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="py-8">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 面包屑 */}
                <nav className="mb-6">
                    <ol className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <li>
                            <Link href="/" className="hover:text-primary transition-colors">
                                首页
                            </Link>
                        </li>
                        <li>/</li>
                        <li>
                            <Link href="/pets" className="hover:text-primary transition-colors">
                                浏览宠物
                            </Link>
                        </li>
                        <li>/</li>
                        <li>
                            <Link href={`/pets/${pet.id}`} className="hover:text-primary transition-colors">
                                {pet.name}
                            </Link>
                        </li>
                        <li>/</li>
                        <li className="text-gray-900 dark:text-white font-medium">
                            申请领养
                        </li>
                    </ol>
                </nav>

                {/* 宠物信息卡片 */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-8 border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-xl overflow-hidden">
                            <img
                                src={pet.images[0] || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=200&fit=crop'}
                                alt={pet.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {pet.name}
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400">
                                {pet.breed || (pet.species === 'dog' ? '狗狗' : pet.species === 'cat' ? '猫咪' : '其他')}
                                {' · '} 📍 {pet.location}
                            </p>
                        </div>
                    </div>
                </div>

                {/* 申请表单 */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                    <ApplicationForm petId={pet.id} petName={pet.name} />
                </div>
            </div>
        </div>
    )
}
