// 数据库类型定义

export type UserRole = 'user' | 'publisher' | 'admin'
export type PetSpecies = 'dog' | 'cat' | 'other'
export type PetGender = 'male' | 'female'
export type PetSize = 'small' | 'medium' | 'large'
export type PetStatus = 'available' | 'pending' | 'adopted'
export type ApplicationStatus = 'pending' | 'approved' | 'rejected'

// 用户表
export interface User {
    id: string
    full_name: string | null
    avatar_url: string | null
    role: UserRole
    phone: string | null
    address: string | null
    bio: string | null
    created_at: string
    updated_at: string
}

// 宠物表
export interface Pet {
    id: string
    publisher_id: string
    name: string
    species: PetSpecies
    breed: string | null
    age: number | null // 月龄
    gender: PetGender | null
    size: PetSize | null
    location: string
    description: string | null
    health_status: string | null
    vaccination_status: boolean
    neutered: boolean
    images: string[]
    status: PetStatus
    created_at: string
    updated_at: string
    // 关联字段
    publisher?: User
}

// 领养申请表
export interface AdoptionApplication {
    id: string
    pet_id: string
    applicant_id: string
    status: ApplicationStatus
    message: string | null
    living_situation: string | null
    experience: string | null
    reason: string | null
    created_at: string
    updated_at: string
    // 关联字段
    pet?: Pet
    applicant?: User
}

// 收藏表
export interface Favorite {
    id: string
    user_id: string
    pet_id: string
    created_at: string
    // 关联字段
    pet?: Pet
}

// 消息表
export interface Message {
    id: string
    sender_id: string
    receiver_id: string
    pet_id: string | null
    application_id: string | null
    content: string
    read: boolean
    created_at: string
    // 关联字段
    sender?: User
    receiver?: User
    pet?: Pet
    application?: AdoptionApplication
}

// 表单类型
export interface PetFormData {
    name: string
    species: PetSpecies
    breed: string
    age: number | null
    gender: PetGender | null
    size: PetSize | null
    location: string
    description: string
    health_status: string
    vaccination_status: boolean
    neutered: boolean
    images?: string[]
}

export interface ApplicationFormData {
    message: string
    living_situation: string
    experience: string
    reason: string
}

export interface ProfileFormData {
    full_name: string
    phone: string
    address: string
    bio: string
}

// 筛选器类型
export interface PetFilters {
    species?: PetSpecies
    gender?: PetGender
    size?: PetSize
    location?: string
    minAge?: number
    maxAge?: number
}

// 分页类型
export interface PaginationParams {
    page: number
    limit: number
}

export interface PaginatedResponse<T> {
    data: T[]
    total: number
    page: number
    limit: number
    totalPages: number
}
