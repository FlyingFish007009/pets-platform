'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { UserMenu } from '@/components/ui/UserMenu'
import { cn } from '@/lib/utils/helpers'
import type { User } from '@supabase/supabase-js'

export function Header() {
    const [user, setUser] = useState<User | null>(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isScrolled, setIsScrolled] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        // 获取当前用户
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        getUser()

        // 监听认证状态变化
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        // 监听滚动
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10)
        }
        window.addEventListener('scroll', handleScroll)

        return () => {
            subscription.unsubscribe()
            window.removeEventListener('scroll', handleScroll)
        }
    }, [supabase.auth])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        window.location.href = '/'
    }

    const navLinks = [
        { href: '/pets', label: '浏览宠物' },
        { href: '/publish', label: '发布领养', requireAuth: true },
        { href: '/applications', label: '我的申请', requireAuth: true },
        { href: '/favorites', label: '收藏', requireAuth: true },
    ]

    return (
        <header
            className={cn(
                'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
                isScrolled
                    ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-sm'
                    : 'bg-transparent'
            )}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 lg:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-3xl">🐾</span>
                        <span className="text-xl font-bold gradient-text">宠爱有家</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-8">
                        {navLinks.map((link) => {
                            if (link.requireAuth && !user) return null
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors font-medium"
                                >
                                    {link.label}
                                </Link>
                            )
                        })}
                    </nav>

                    {/* Theme Toggle & Auth Buttons */}
                    <div className="hidden lg:flex items-center gap-4">
                        <ThemeToggle />
                        {user ? (
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/favorites"
                                    className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-primary transition-colors"
                                    title="我的收藏"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                </Link>
                                <UserMenu user={user} onSignOut={handleSignOut} />
                            </div>
                        ) : (
                            <>
                                <Link href="/login">
                                    <Button variant="ghost">登录</Button>
                                </Link>
                                <Link href="/register">
                                    <Button variant="primary">注册</Button>
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="lg:hidden p-2 text-gray-600 dark:text-gray-300"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {isMenuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="lg:hidden py-4 border-t border-gray-200 dark:border-gray-700 animate-slide-up">
                        <nav className="flex flex-col gap-4">
                            {navLinks.map((link) => {
                                if (link.requireAuth && !user) return null
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors font-medium py-2"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        {link.label}
                                    </Link>
                                )
                            })}
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-2">
                                {user ? (
                                    <div className="flex flex-col gap-3">
                                        <Link href="/profile" className="text-gray-600 dark:text-gray-300 hover:text-primary">
                                            个人资料
                                        </Link>
                                        <button
                                            onClick={handleSignOut}
                                            className="text-left text-gray-600 dark:text-gray-300 hover:text-primary"
                                        >
                                            退出登录
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-3">
                                        <Link href="/login" className="flex-1">
                                            <Button variant="outline" className="w-full">登录</Button>
                                        </Link>
                                        <Link href="/register" className="flex-1">
                                            <Button variant="primary" className="w-full">注册</Button>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </nav>
                    </div>
                )}
            </div>
        </header>
    )
}
