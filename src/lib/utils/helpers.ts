import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// 合并 Tailwind CSS 类名
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

// 格式化日期
export function formatDate(dateString: string): string {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })
}

// 格式化相对时间
export function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return '刚刚'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} 分钟前`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} 小时前`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} 天前`

    return formatDate(dateString)
}

// 格式化宠物年龄
export function formatPetAge(months: number | null): string {
    if (months === null) return '未知'
    if (months < 12) return `${months} 个月`
    const years = Math.floor(months / 12)
    const remainingMonths = months % 12
    if (remainingMonths === 0) return `${years} 岁`
    return `${years} 岁 ${remainingMonths} 个月`
}

// 获取物种中文名称
export function getSpeciesLabel(species: string): string {
    const labels: Record<string, string> = {
        dog: '狗狗',
        cat: '猫咪',
        other: '其他',
    }
    return labels[species] || species
}

// 获取性别中文名称
export function getGenderLabel(gender: string | null): string {
    if (!gender) return '未知'
    const labels: Record<string, string> = {
        male: '公',
        female: '母',
    }
    return labels[gender] || gender
}

// 获取体型中文名称
export function getSizeLabel(size: string | null): string {
    if (!size) return '未知'
    const labels: Record<string, string> = {
        small: '小型',
        medium: '中型',
        large: '大型',
    }
    return labels[size] || size
}

// 获取状态中文名称
export function getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        available: '待领养',
        pending: '申请中',
        adopted: '已领养',
    }
    return labels[status] || status
}

// 获取申请状态中文名称
export function getApplicationStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        pending: '待审核',
        approved: '已通过',
        rejected: '已拒绝',
    }
    return labels[status] || status
}

// 获取状态颜色类名
export function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        available: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        adopted: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
}

// 验证邮箱格式
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

// 获取默认头像URL
export function getDefaultAvatarUrl(name: string): string {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FF6B6B&color=fff`
}

// 截断文本
export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength) + '...'
}
