import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPetById, getMyPets } from '@/lib/actions/pets'
import { checkFavorite, addFavorite, removeFavorite } from '@/lib/actions/favorites'
import { PetGallery } from '@/components/pets/PetGallery'
import { ApplicationForm } from '@/components/forms/ApplicationForm'
import { Button } from '@/components/ui/Button'
import { createClient } from '@/lib/supabase/server'
import { Metadata } from 'next'

interface PetDetailPageProps {
    params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PetDetailPageProps): Promise<Metadata> {
    const { id } = await params
    const pet = await getPetById(id)

    if (!pet) {
        return { title: '宠物未找到 - 宠爱有家' }
    }

    return {
        title: `${pet.name} - 宠爱有家`,
        description: pet.description || `${pet.name} 正在等待一个温暖的家`,
    }
}

function formatAge(months: number | null) {
    if (!months) return '未知'
    if (months < 12) return `${months}月龄`
    const years = Math.floor(months / 12)
    const remainingMonths = months % 12
    if (remainingMonths === 0) return `${years}岁`
    return `${years}岁${remainingMonths}个月`
}

function formatSize(size: string | null) {
    const sizeMap: Record<string, string> = {
        small: '小型',
        medium: '中型',
        large: '大型',
    }
    return size ? sizeMap[size] || size : '未知'
}

export default async function PetDetailPage({ params }: PetDetailPageProps) {
    const { id } = await params
    const pet = await getPetById(id)

    if (!pet) {
        notFound()
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const isFavorited = user ? await checkFavorite(pet.id) : false
    const isOwner = user?.id === pet.publisher_id

    const speciesMap: Record<string, string> = {
        dog: '狗狗',
        cat: '猫咪',
        other: '其他',
    }

    return (
        <div className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                        <li className="text-gray-900 dark:text-white font-medium">
                            {pet.name}
                        </li>
                    </ol>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* 左侧：图片轮播 */}
                    <div>
                        <PetGallery images={pet.images} petName={pet.name} />
                    </div>

                    {/* 右侧：详细信息 */}
                    <div className="space-y-8">
                        {/* 基本信息 */}
                        <div>
                            <div className="flex items-start justify-between">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                        {pet.name}
                                    </h1>
                                    <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
                                        {pet.breed || speciesMap[pet.species]}
                                    </p>
                                </div>
                                {/* 状态标签 */}
                                {pet.status !== 'available' && (
                                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${pet.status === 'pending'
                                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                            : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                        }`}>
                                        {pet.status === 'pending' ? '申请中' : '已领养'}
                                    </span>
                                )}
                            </div>

                            {/* 快速信息 */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center">
                                    <div className="text-2xl mb-1">🎂</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">年龄</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{formatAge(pet.age)}</div>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center">
                                    <div className="text-2xl mb-1">{pet.gender === 'male' ? '♂️' : '♀️'}</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">性别</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">
                                        {pet.gender === 'male' ? '公' : pet.gender === 'female' ? '母' : '未知'}
                                    </div>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center">
                                    <div className="text-2xl mb-1">📏</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">体型</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{formatSize(pet.size)}</div>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center">
                                    <div className="text-2xl mb-1">📍</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">地区</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{pet.location}</div>
                                </div>
                            </div>
                        </div>

                        {/* 健康信息 */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">健康状况</h3>
                            <div className="flex flex-wrap gap-3">
                                <span className={`px-4 py-2 rounded-full text-sm ${pet.vaccination_status
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                    }`}>
                                    {pet.vaccination_status ? '✅ 已接种疫苗' : '❌ 未接种疫苗'}
                                </span>
                                <span className={`px-4 py-2 rounded-full text-sm ${pet.neutered
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                    }`}>
                                    {pet.neutered ? '✅ 已绝育' : '❌ 未绝育'}
                                </span>
                            </div>
                            {pet.health_status && (
                                <p className="mt-4 text-gray-600 dark:text-gray-400">
                                    {pet.health_status}
                                </p>
                            )}
                        </div>

                        {/* 详细介绍 */}
                        {pet.description && (
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">关于 {pet.name}</h3>
                                <p className="text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">
                                    {pet.description}
                                </p>
                            </div>
                        )}

                        {/* 发布者信息 */}
                        {pet.publisher && (
                            <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                                    {pet.publisher.avatar_url ? (
                                        <img
                                            src={pet.publisher.avatar_url}
                                            alt={pet.publisher.full_name || '发布者'}
                                            className="w-full h-full rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-primary font-semibold text-lg">
                                            {pet.publisher.full_name?.charAt(0) || 'U'}
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <div className="font-medium text-gray-900 dark:text-white">
                                        {pet.publisher.full_name || '匿名用户'}
                                    </div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        发布于 {new Date(pet.created_at).toLocaleDateString('zh-CN')}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 操作按钮 */}
                        <div className="flex gap-4">
                            {isOwner ? (
                                <Link href={`/publish/${pet.id}/edit`} className="flex-1">
                                    <Button className="w-full">编辑宠物信息</Button>
                                </Link>
                            ) : pet.status === 'available' ? (
                                <>
                                    {user ? (
                                        <Link href={`/pets/${pet.id}/apply`} className="flex-1">
                                            <Button className="w-full">申请领养</Button>
                                        </Link>
                                    ) : (
                                        <Link href="/login" className="flex-1">
                                            <Button className="w-full">登录后申请领养</Button>
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <Button disabled className="flex-1">
                                    {pet.status === 'pending' ? '有人正在申请中' : '已被领养'}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
