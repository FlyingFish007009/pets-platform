import { Suspense } from 'react'
import { getPets } from '@/lib/actions/pets'
import { PetCard } from '@/components/pets/PetCard'
import { PetFilter } from '@/components/pets/PetFilter'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import { Metadata } from 'next'
import type { PetFilters } from '@/lib/types/database'

export const metadata: Metadata = {
    title: '浏览宠物 - 宠爱有家',
    description: '浏览所有待领养的宠物，找到您的完美伴侣',
}

interface PetsPageProps {
    searchParams: Promise<{
        species?: string
        gender?: string
        size?: string
        age?: string
        location?: string
        search?: string
        page?: string
    }>
}

function parseAgeFilter(age?: string): { minAge?: number; maxAge?: number } {
    if (!age) return {}

    switch (age) {
        case '0-12':
            return { minAge: 0, maxAge: 12 }
        case '12-36':
            return { minAge: 12, maxAge: 36 }
        case '36-84':
            return { minAge: 36, maxAge: 84 }
        case '84+':
            return { minAge: 84 }
        default:
            return {}
    }
}

async function PetsList({ searchParams }: { searchParams: Awaited<PetsPageProps['searchParams']> }) {
    const filters: PetFilters = {
        species: searchParams.species as PetFilters['species'],
        gender: searchParams.gender as PetFilters['gender'],
        size: searchParams.size as PetFilters['size'],
        location: searchParams.location,
        ...parseAgeFilter(searchParams.age),
    }

    const page = parseInt(searchParams.page || '1')
    const { data: pets, totalPages, total } = await getPets(filters, page, 12, searchParams.search)

    if (pets.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="text-6xl mb-4">🐾</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    暂时没有找到匹配的宠物
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    尝试调整筛选条件，或者稍后再来看看
                </p>
                <Link href="/pets">
                    <Button variant="outline">清除筛选</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <p className="text-gray-600 dark:text-gray-400">
                    共找到 <span className="font-semibold text-gray-900 dark:text-white">{total}</span> 只待领养宠物
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {pets.map((pet) => (
                    <PetCard key={pet.id} pet={pet} />
                ))}
            </div>

            {/* 分页 */}
            {totalPages > 1 && (
                <div className="flex justify-center gap-2">
                    {page > 1 && (
                        <Link href={`/pets?page=${page - 1}`}>
                            <Button variant="outline">上一页</Button>
                        </Link>
                    )}
                    <span className="flex items-center px-4 text-gray-600 dark:text-gray-400">
                        第 {page} / {totalPages} 页
                    </span>
                    {page < totalPages && (
                        <Link href={`/pets?page=${page + 1}`}>
                            <Button variant="outline">下一页</Button>
                        </Link>
                    )}
                </div>
            )}
        </div>
    )
}

export default async function PetsPage({ searchParams }: PetsPageProps) {
    const params = await searchParams

    return (
        <div className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 页面标题 */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        浏览宠物
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        发现可爱的毛孩子，开始您的领养之旅
                    </p>
                </div>

                {/* 搜索栏 */}
                <form action="/pets" method="GET" className="mb-8">
                    <div className="relative max-w-xl">
                        <input
                            type="text"
                            name="search"
                            defaultValue={params.search}
                            placeholder="搜索宠物名称、品种..."
                            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                        <svg
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                    </div>
                </form>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* 侧边筛选器 */}
                    <aside className="lg:w-72 flex-shrink-0">
                        <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-2xl h-96" />}>
                            <PetFilter />
                        </Suspense>
                    </aside>

                    {/* 宠物列表 */}
                    <main className="flex-1">
                        <Suspense
                            fallback={
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="animate-pulse">
                                            <div className="aspect-square rounded-2xl bg-gray-200 dark:bg-gray-700" />
                                            <div className="mt-4 h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                                            <div className="mt-2 h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                                        </div>
                                    ))}
                                </div>
                            }
                        >
                            <PetsList searchParams={params} />
                        </Suspense>
                    </main>
                </div>
            </div>
        </div>
    )
}
