'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { AdoptionApplication, ApplicationFormData } from '@/lib/types/database'

// 提交领养申请
export async function submitApplication(petId: string, formData: ApplicationFormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    // 检查是否已经申请过
    const { data: existing } = await supabase
        .from('adoption_applications')
        .select('id')
        .eq('pet_id', petId)
        .eq('applicant_id', user.id)
        .single()

    if (existing) {
        return { error: '您已经申请过这只宠物了' }
    }

    const { data, error } = await supabase
        .from('adoption_applications')
        .insert({
            pet_id: petId,
            applicant_id: user.id,
            ...formData,
            status: 'pending',
        })
        .select()
        .single()

    if (error) {
        console.error('提交申请失败:', error)
        return { error: '提交失败，请重试' }
    }

    revalidatePath('/applications')
    revalidatePath(`/pets/${petId}`)
    return { data }
}

// 获取我的申请列表
export async function getMyApplications(): Promise<AdoptionApplication[]> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return []
    }

    const { data, error } = await supabase
        .from('adoption_applications')
        .select('*, pet:pets(*)')
        .eq('applicant_id', user.id)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('获取申请列表失败:', error)
        return []
    }

    return data as AdoptionApplication[]
}

// 获取收到的申请列表（发布者）
export async function getReceivedApplications(): Promise<AdoptionApplication[]> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return []
    }

    // 首先获取用户发布的宠物ID
    const { data: myPets } = await supabase
        .from('pets')
        .select('id')
        .eq('publisher_id', user.id)

    if (!myPets || myPets.length === 0) {
        return []
    }

    const petIds = myPets.map(pet => pet.id)

    const { data, error } = await supabase
        .from('adoption_applications')
        .select('*, pet:pets(*), applicant:users!applicant_id(*)')
        .in('pet_id', petIds)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('获取收到的申请失败:', error)
        return []
    }

    return data as AdoptionApplication[]
}

// 获取单个申请详情
export async function getApplicationById(id: string): Promise<AdoptionApplication | null> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return null
    }

    const { data, error } = await supabase
        .from('adoption_applications')
        .select('*, pet:pets(*, publisher:users!publisher_id(*)), applicant:users!applicant_id(*)')
        .eq('id', id)
        .single()

    if (error) {
        console.error('获取申请详情失败:', error)
        return null
    }

    return data as AdoptionApplication
}

// 更新申请状态（发布者）
export async function updateApplicationStatus(
    applicationId: string,
    status: 'approved' | 'rejected'
) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: '请先登录' }
    }

    // 获取申请信息
    const { data: application } = await supabase
        .from('adoption_applications')
        .select('pet_id, pet:pets(publisher_id)')
        .eq('id', applicationId)
        .single()

    if (!application) {
        return { error: '申请不存在' }
    }

    // 检查是否是宠物发布者
    // Fix: Supabase might return an array for relations depending on schema or query, explicitly cast to unknown first
    const petData = application.pet as unknown
    const pet = (Array.isArray(petData) ? petData[0] : petData) as { publisher_id: string } | null

    if (pet?.publisher_id !== user.id) {
        return { error: '无权操作' }
    }

    const { error } = await supabase
        .from('adoption_applications')
        .update({
            status,
            updated_at: new Date().toISOString(),
        })
        .eq('id', applicationId)

    if (error) {
        console.error('更新申请状态失败:', error)
        return { error: '更新失败，请重试' }
    }

    // 如果批准，更新宠物状态
    if (status === 'approved') {
        await supabase
            .from('pets')
            .update({ status: 'adopted' })
            .eq('id', application.pet_id)
    }

    revalidatePath('/applications')
    return { success: true }
}
