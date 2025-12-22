'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { Pet } from '@/lib/types/database'
import { cn } from '@/lib/utils/helpers'

interface PetCardProps {
    pet: Pet
    showFavoriteButton?: boolean
    onFavoriteToggle?: (petId: string, isFavorited: boolean) => void
    isFavorited?: boolean
}

export function PetCard({
    pet,
    showFavoriteButton = true,
    onFavoriteToggle,
    isFavorited = false,
}: PetCardProps) {
    const [favorited, setFavorited] = useState(isFavorited)
    const [isAnimating, setIsAnimating] = useState(false)

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        setIsAnimating(true)
        setFavorited(!favorited)
        onFavoriteToggle?.(pet.id, !favorited)

        setTimeout(() => setIsAnimating(false), 300)
    }

    const speciesEmoji = {
        dog: '🐕',
        cat: '🐈',
        other: '🐾',
    }

    const formatAge = (months: number | null) => {
        if (!months) return '未知'
        if (months < 12) return `${months}月龄`
        return `${Math.floor(months / 12)}岁`
    }

    const mainImage = pet.images?.[0] || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=400&fit=crop'

    return (
        <Link
            href={`/pets/${pet.id}`}
            className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md card-hover block"
        >
            <div className="relative aspect-square overflow-hidden">
                <img
                    src={mainImage}
                    alt={pet.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {/* 状态标签 */}
                {pet.status !== 'available' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white font-semibold text-lg">
                            {pet.status === 'pending' ? '申请中' : '已领养'}
                        </span>
                    </div>
                )}
                {/* 收藏按钮 */}
                {showFavoriteButton && (
                    <button
                        onClick={handleFavoriteClick}
                        className={cn(
                            'absolute top-3 right-3 w-10 h-10 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center transition-all duration-200',
                            'hover:bg-white dark:hover:bg-gray-800 hover:scale-110',
                            isAnimating && 'animate-heart-beat'
                        )}
                    >
                        <svg
                            className={cn(
                                'w-5 h-5 transition-colors',
                                favorited ? 'fill-red-500 text-red-500' : 'fill-none text-gray-600 dark:text-gray-300'
                            )}
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                            />
                        </svg>
                    </button>
                )}
            </div>
            <div className="p-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {pet.name}
                    </h3>
                    <span className="text-2xl">{speciesEmoji[pet.species]}</span>
                </div>
                {pet.breed && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                        {pet.breed}
                    </p>
                )}
                <div className="flex items-center gap-3 mt-3 text-sm text-gray-500 dark:text-gray-400">
                    <span>{formatAge(pet.age)}</span>
                    <span>•</span>
                    <span>{pet.gender === 'male' ? '♂ 公' : pet.gender === 'female' ? '♀ 母' : '未知'}</span>
                    <span>•</span>
                    <span>📍 {pet.location}</span>
                </div>
            </div>
        </Link>
    )
}
