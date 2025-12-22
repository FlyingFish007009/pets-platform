'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isValidEmail } from '@/lib/utils/helpers'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!isValidEmail(email)) {
        return { error: '请输入有效的邮箱地址' }
    }

    if (!password) {
        return { error: '请输入密码' }
    }

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        // 根据错误类型返回更具体的信息
        if (error.message.includes('Invalid login credentials')) {
            return { error: '邮箱或密码错误' }
        }
        if (error.message.includes('Email not confirmed')) {
            return { error: '请先验证您的邮箱，检查收件箱中的确认链接' }
        }
        if (error.message.includes('Too many requests')) {
            return { error: '尝试次数过多，请稍后再试' }
        }
        // 开发环境显示详细错误
        console.error('Login error:', error.message)
        return { error: `登录失败: ${error.message}` }
    }

    revalidatePath('/', 'layout')
    redirect('/')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = formData.get('fullName') as string

    if (!isValidEmail(email)) {
        return { error: '请输入有效的邮箱地址' }
    }

    if (!password || password.length < 6) {
        return { error: '密码长度至少需要6位' }
    }

    if (!fullName) {
        return { error: '请输入您的称呼' }
    }

    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
                avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=FF6B6B&color=fff`,
            },
        },
    })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    redirect('/')
}

export async function signOut() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath('/', 'layout')
    redirect('/login')
}
