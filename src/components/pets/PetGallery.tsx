'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { cn } from '@/lib/utils/helpers'

interface PetGalleryProps {
    images: string[]
    petName: string
    autoPlay?: boolean
    autoPlayInterval?: number
}

export function PetGallery({
    images,
    petName,
    autoPlay = true,
    autoPlayInterval = 5000
}: PetGalleryProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay)
    const [touchStart, setTouchStart] = useState<number | null>(null)
    const [touchEnd, setTouchEnd] = useState<number | null>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    // 如果没有图片，使用默认图片
    const displayImages = images.length > 0 ? images : [
        'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&fit=crop'
    ]

    const goToPrevious = useCallback(() => {
        setCurrentIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1))
    }, [displayImages.length])

    const goToNext = useCallback(() => {
        setCurrentIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1))
    }, [displayImages.length])

    const goToSlide = (index: number) => {
        setCurrentIndex(index)
        setIsAutoPlaying(false)
        setTimeout(() => setIsAutoPlaying(true), 8000)
    }

    // 自动播放
    useEffect(() => {
        if (!isAutoPlaying || displayImages.length <= 1) return

        const interval = setInterval(goToNext, autoPlayInterval)
        return () => clearInterval(interval)
    }, [isAutoPlaying, goToNext, autoPlayInterval, displayImages.length])

    // 触摸滑动支持
    const minSwipeDistance = 50

    const onTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null)
        setTouchStart(e.targetTouches[0].clientX)
    }

    const onTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX)
    }

    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return

        const distance = touchStart - touchEnd
        const isLeftSwipe = distance > minSwipeDistance
        const isRightSwipe = distance < -minSwipeDistance

        if (isLeftSwipe) {
            goToNext()
            setIsAutoPlaying(false)
            setTimeout(() => setIsAutoPlaying(true), 8000)
        }
        if (isRightSwipe) {
            goToPrevious()
            setIsAutoPlaying(false)
            setTimeout(() => setIsAutoPlaying(true), 8000)
        }
    }

    // 键盘导航
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') {
                goToPrevious()
                setIsAutoPlaying(false)
                setTimeout(() => setIsAutoPlaying(true), 8000)
            }
            if (e.key === 'ArrowRight') {
                goToNext()
                setIsAutoPlaying(false)
                setTimeout(() => setIsAutoPlaying(true), 8000)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [goToNext, goToPrevious])

    return (
        <div className="space-y-4" ref={containerRef}>
            {/* 主图轮播 */}
            <div
                className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 group cursor-pointer"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                {/* 图片容器 */}
                {displayImages.map((image, index) => (
                    <div
                        key={index}
                        className={cn(
                            'absolute inset-0 transition-all duration-700 ease-in-out',
                            index === currentIndex
                                ? 'opacity-100 scale-100 z-10'
                                : index === (currentIndex - 1 + displayImages.length) % displayImages.length
                                    ? 'opacity-0 -translate-x-full scale-95 z-0'
                                    : index === (currentIndex + 1) % displayImages.length
                                        ? 'opacity-0 translate-x-full scale-95 z-0'
                                        : 'opacity-0 scale-95 z-0'
                        )}
                    >
                        <img
                            src={image}
                            alt={`${petName} - 图片 ${index + 1}`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            loading={index === 0 ? 'eager' : 'lazy'}
                        />
                        {/* Hover 渐变遮罩效果 */}
                        <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    </div>
                ))}

                {/* 渐变遮罩 */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/30 to-transparent z-20 pointer-events-none" />

                {/* 导航按钮 */}
                {displayImages.length > 1 && (
                    <>
                        <button
                            onClick={() => {
                                goToPrevious()
                                setIsAutoPlaying(false)
                                setTimeout(() => setIsAutoPlaying(true), 8000)
                            }}
                            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm flex items-center justify-center text-gray-700 dark:text-gray-200 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white dark:hover:bg-gray-800 hover:scale-110"
                            aria-label="上一张"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button
                            onClick={() => {
                                goToNext()
                                setIsAutoPlaying(false)
                                setTimeout(() => setIsAutoPlaying(true), 8000)
                            }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm flex items-center justify-center text-gray-700 dark:text-gray-200 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white dark:hover:bg-gray-800 hover:scale-110"
                            aria-label="下一张"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>

                        {/* 图片计数和指示器 */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
                            {displayImages.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => goToSlide(index)}
                                    className={cn(
                                        'transition-all duration-300 rounded-full',
                                        index === currentIndex
                                            ? 'w-8 h-2 bg-white'
                                            : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                                    )}
                                    aria-label={`查看第 ${index + 1} 张图片`}
                                />
                            ))}
                        </div>

                        {/* 图片计数标签 */}
                        <div className="absolute top-4 right-4 z-30 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-sm font-medium">
                            {currentIndex + 1} / {displayImages.length}
                        </div>
                    </>
                )}
            </div>

            {/* 缩略图列表 */}
            {displayImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {displayImages.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => goToSlide(index)}
                            className={cn(
                                'flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden transition-all duration-300',
                                index === currentIndex
                                    ? 'ring-2 ring-primary ring-offset-2 scale-105'
                                    : 'opacity-60 hover:opacity-100 hover:scale-105'
                            )}
                        >
                            <img
                                src={image}
                                alt={`${petName} - 缩略图 ${index + 1}`}
                                className="w-full h-full object-cover"
                                loading="lazy"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
