'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Favorite, Pet } from '@/lib/types/database'

// 添加收藏
export async function addFavorite(petId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    const { error } = await supabase
        .from('favorites')
        .insert({
            user_id: user.id,
            pet_id: petId,
        })

    if (error) {
        if (error.code === '23505') {
            return { error: '已经收藏过了' }
        }
        console.error('添加收藏失败:', error)
        return { error: '收藏失败，请重试' }
    }

    revalidatePath('/favorites')
    revalidatePath(`/pets/${petId}`)
    return { success: true }
}

// 取消收藏
export async function removeFavorite(petId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('pet_id', petId)

    if (error) {
        console.error('取消收藏失败:', error)
        return { error: '取消失败，请重试' }
    }

    revalidatePath('/favorites')
    revalidatePath(`/pets/${petId}`)
    return { success: true }
}

// 检查是否已收藏
export async function checkFavorite(petId: string): Promise<boolean> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return false
    }

    const { data } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('pet_id', petId)
        .single()

    return !!data
}

// 获取用户收藏列表
export async function getFavorites(): Promise<(Favorite & { pet: Pet })[]> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return []
    }

    const { data, error } = await supabase
        .from('favorites')
        .select('*, pet:pets(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('获取收藏列表失败:', error)
        return []
    }

    return data as (Favorite & { pet: Pet })[]
}
