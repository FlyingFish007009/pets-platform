'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils/helpers'
import type { User } from '@supabase/supabase-js'

interface UserMenuProps {
    user: User
    onSignOut: () => void
}

export function UserMenu({ user, onSignOut }: UserMenuProps) {
    const [isOpen, setIsOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    // 用户信息
    const userName = user.user_metadata?.full_name || user.email?.split('@')[0] || '用户'
    const userEmail = user.email || ''
    const userAvatar = user.user_metadata?.avatar_url

    // 点击外部关闭菜单
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // 菜单项
    const menuItems = [
        { icon: '👤', label: '个人资料', href: '/profile' },
        { icon: '🐾', label: '我的宠物', href: '/profile?tab=pets' },
        { icon: '📋', label: '领养申请', href: '/applications' },
        { icon: '❤️', label: '我的收藏', href: '/favorites' },
        { icon: '⚙️', label: '设置', href: '/profile?tab=settings' },
    ]

    return (
        <div className="relative" ref={menuRef}>
            {/* 头像按钮 */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    'flex items-center gap-2 p-1 rounded-full',
                    'hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
                    'focus:outline-none focus:ring-2 focus:ring-primary/50'
                )}
            >
                {userAvatar ? (
                    <img
                        src={userAvatar}
                        alt={userName}
                        className="w-10 h-10 rounded-full object-cover border-2 border-primary/20"
                    />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg">
                        {userName.charAt(0).toUpperCase()}
                    </div>
                )}
            </button>

            {/* 下拉菜单 */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-scale-in">
                    {/* 用户信息头部 */}
                    <div className="p-4 bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20">
                        <div className="flex items-center gap-3">
                            {userAvatar ? (
                                <img
                                    src={userAvatar}
                                    alt={userName}
                                    className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-gray-700 shadow-md"
                                />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-xl shadow-md">
                                    {userName.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 dark:text-white truncate">
                                    {userName}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                    {userEmail}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* 菜单项 */}
                    <div className="py-2">
                        {menuItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                            >
                                <span className="text-lg">{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>

                    {/* 分隔线 */}
                    <div className="border-t border-gray-100 dark:border-gray-700" />

                    {/* 退出按钮 */}
                    <div className="py-2">
                        <button
                            onClick={() => {
                                setIsOpen(false)
                                onSignOut()
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                            <span className="text-lg">🚪</span>
                            <span>退出登录</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
