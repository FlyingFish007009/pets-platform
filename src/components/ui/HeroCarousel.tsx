'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils/helpers'

interface HeroCarouselProps {
    images: {
        url: string
        alt: string
    }[]
    autoPlayInterval?: number
}

export function HeroCarousel({ images, autoPlayInterval = 4000 }: HeroCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isAutoPlaying, setIsAutoPlaying] = useState(true)

    const goToNext = useCallback(() => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
    }, [images.length])

    const goToPrevious = useCallback(() => {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
    }, [images.length])

    const goToSlide = (index: number) => {
        setCurrentIndex(index)
        setIsAutoPlaying(false)
        // 5秒后恢复自动播放
        setTimeout(() => setIsAutoPlaying(true), 5000)
    }

    // 自动播放
    useEffect(() => {
        if (!isAutoPlaying || images.length <= 1) return

        const interval = setInterval(goToNext, autoPlayInterval)
        return () => clearInterval(interval)
    }, [isAutoPlaying, goToNext, autoPlayInterval, images.length])

    if (images.length === 0) return null

    return (
        <div className="relative w-full h-full group">
            {/* 图片容器 */}
            <div className="relative w-full h-full overflow-hidden rounded-2xl">
                {images.map((image, index) => (
                    <div
                        key={index}
                        className={cn(
                            'absolute inset-0 transition-all duration-700 ease-in-out',
                            index === currentIndex
                                ? 'opacity-100 scale-100'
                                : 'opacity-0 scale-105'
                        )}
                    >
                        <img
                            src={image.url}
                            alt={image.alt}
                            className="w-full h-full object-cover"
                        />
                    </div>
                ))}
            </div>

            {/* 导航按钮 */}
            {images.length > 1 && (
                <>
                    <button
                        onClick={() => {
                            goToPrevious()
                            setIsAutoPlaying(false)
                            setTimeout(() => setIsAutoPlaying(true), 5000)
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center text-gray-600 dark:text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-white dark:hover:bg-gray-800"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        onClick={() => {
                            goToNext()
                            setIsAutoPlaying(false)
                            setTimeout(() => setIsAutoPlaying(true), 5000)
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center text-gray-600 dark:text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-white dark:hover:bg-gray-800"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    {/* 指示器 */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                        {images.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => goToSlide(index)}
                                className={cn(
                                    'w-2 h-2 rounded-full transition-all',
                                    index === currentIndex
                                        ? 'w-6 bg-white'
                                        : 'bg-white/50 hover:bg-white/80'
                                )}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
