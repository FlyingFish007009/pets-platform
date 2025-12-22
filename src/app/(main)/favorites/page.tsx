import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getFavorites } from '@/lib/actions/favorites'
import { PetCard } from '@/components/pets/PetCard'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: '我的收藏 - 宠爱有家',
    description: '查看您收藏的宠物',
}

export default async function FavoritesPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login?next=/favorites')
    }

    const favorites = await getFavorites()

    return (
        <div className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        我的收藏
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        您收藏的可爱宠物
                    </p>
                </div>

                {favorites.length === 0 ? (
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-12 text-center">
                        <div className="text-6xl mb-4">💖</div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            还没有收藏
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            浏览宠物列表，点击心形图标收藏喜欢的宠物
                        </p>
                        <Link href="/pets">
                            <button className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors">
                                开始浏览
                            </button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {favorites.map((favorite) => (
                            <PetCard
                                key={favorite.id}
                                pet={favorite.pet}
                                isFavorited={true}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
