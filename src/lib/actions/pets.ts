'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Pet, PetFilters, PetFormData, PaginatedResponse } from '@/lib/types/database'

// 获取宠物列表（带筛选和分页）
export async function getPets(
    filters?: PetFilters,
    page: number = 1,
    limit: number = 12,
    search?: string
): Promise<PaginatedResponse<Pet>> {
    const supabase = await createClient()
    const offset = (page - 1) * limit

    let query = supabase
        .from('pets')
        .select('*, publisher:users!publisher_id(*)', { count: 'exact' })
        .eq('status', 'available')
        .order('created_at', { ascending: false })

    // 应用筛选条件
    if (filters?.species) {
        query = query.eq('species', filters.species)
    }
    if (filters?.gender) {
        query = query.eq('gender', filters.gender)
    }
    if (filters?.size) {
        query = query.eq('size', filters.size)
    }
    if (filters?.location) {
        query = query.ilike('location', `%${filters.location}%`)
    }
    if (filters?.minAge !== undefined) {
        query = query.gte('age', filters.minAge)
    }
    if (filters?.maxAge !== undefined) {
        query = query.lte('age', filters.maxAge)
    }

    // 搜索
    if (search) {
        query = query.or(`name.ilike.%${search}%,breed.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // 分页
    query = query.range(offset, offset + limit - 1)

    const { data, count, error } = await query

    if (error) {
        console.error('获取宠物列表失败:', error)
        return { data: [], total: 0, page, limit, totalPages: 0 }
    }

    const total = count ?? 0
    return {
        data: data as Pet[],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    }
}

// 获取单个宠物详情
export async function getPetById(id: string): Promise<Pet | null> {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('pets')
        .select('*, publisher:users!publisher_id(*)')
        .eq('id', id)
        .single()

    if (error) {
        console.error('获取宠物详情失败:', error)
        return null
    }

    return data as Pet
}

// 创建宠物
export async function createPet(formData: PetFormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    const { data, error } = await supabase
        .from('pets')
        .insert({
            ...formData,
            publisher_id: user.id,
            images: [],
            status: 'available',
        })
        .select()
        .single()

    if (error) {
        console.error('创建宠物失败:', error)
        return { error: '创建失败，请重试' }
    }

    revalidatePath('/pets')
    return { data }
}

// 更新宠物
export async function updatePet(id: string, formData: Partial<PetFormData>) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    const { data, error } = await supabase
        .from('pets')
        .update({
            ...formData,
            updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('publisher_id', user.id)
        .select()
        .single()

    if (error) {
        console.error('更新宠物失败:', error)
        return { error: '更新失败，请重试' }
    }

    revalidatePath('/pets')
    revalidatePath(`/pets/${id}`)
    return { data }
}

// 删除宠物
export async function deletePet(id: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    const { error } = await supabase
        .from('pets')
        .delete()
        .eq('id', id)
        .eq('publisher_id', user.id)

    if (error) {
        console.error('删除宠物失败:', error)
        return { error: '删除失败，请重试' }
    }

    revalidatePath('/pets')
    return { success: true }
}

// 上传宠物图片
export async function uploadPetImages(petId: string, formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    const files = formData.getAll('images') as File[]
    const uploadedUrls: string[] = []

    for (const file of files) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${petId}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`

        const { error: uploadError } = await supabase.storage
            .from('pet-images')
            .upload(fileName, file)

        if (uploadError) {
            console.error('上传图片失败:', uploadError)
            continue
        }

        const { data: { publicUrl } } = supabase.storage
            .from('pet-images')
            .getPublicUrl(fileName)

        uploadedUrls.push(publicUrl)
    }

    if (uploadedUrls.length > 0) {
        // 获取现有图片
        const { data: pet } = await supabase
            .from('pets')
            .select('images')
            .eq('id', petId)
            .single()

        const existingImages = pet?.images || []
        const allImages = [...existingImages, ...uploadedUrls]

        // 更新宠物图片
        await supabase
            .from('pets')
            .update({ images: allImages })
            .eq('id', petId)
            .eq('publisher_id', user.id)

        revalidatePath(`/pets/${petId}`)
    }

    return { urls: uploadedUrls }
}

// 获取用户发布的宠物
export async function getMyPets(): Promise<Pet[]> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return []
    }

    const { data, error } = await supabase
        .from('pets')
        .select('*')
        .eq('publisher_id', user.id)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('获取我的宠物失败:', error)
        return []
    }

    return data as Pet[]
}
