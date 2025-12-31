'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { createPet, updatePet, uploadPetImages } from '@/lib/actions/pets'
import type { Pet, PetFormData } from '@/lib/types/database'

const speciesOptions = [
    { value: 'dog', label: '🐕 狗狗' },
    { value: 'cat', label: '🐈 猫咪' },
    { value: 'other', label: '🐾 其他' },
]

const genderOptions = [
    { value: '', label: '请选择' },
    { value: 'male', label: '♂ 公' },
    { value: 'female', label: '♀ 母' },
]

const sizeOptions = [
    { value: '', label: '请选择' },
    { value: 'small', label: '小型' },
    { value: 'medium', label: '中型' },
    { value: 'large', label: '大型' },
]

interface PetFormProps {
    pet?: Pet
    mode?: 'create' | 'edit'
}

export function PetForm({ pet, mode = 'create' }: PetFormProps) {
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [selectedImages, setSelectedImages] = useState<File[]>([])
    // Separate existing images from local previews of new files
    // But simplified approach: keep track of what the final list of "existing" urls should be
    const [existingImages, setExistingImages] = useState<string[]>(pet?.images || [])
    const [previewUrls, setPreviewUrls] = useState<string[]>(pet?.images || [])

    const [formData, setFormData] = useState<PetFormData>({
        name: pet?.name || '',
        species: pet?.species || 'dog',
        breed: pet?.breed || '',
        age: pet?.age || null,
        gender: pet?.gender || null,
        size: pet?.size || null,
        location: pet?.location || '',
        description: pet?.description || '',
        health_status: pet?.health_status || '',
        vaccination_status: pet?.vaccination_status || false,
        neutered: pet?.neutered || false,
    })

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked :
                type === 'number' ? (value ? parseInt(value) : null) : value,
        }))
    }

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length + selectedImages.length + previewUrls.length > 8) {
            setError('最多上传8张图片')
            return
        }

        setSelectedImages((prev) => [...prev, ...files])

        // 生成预览URL
        files.forEach((file) => {
            const reader = new FileReader()
            reader.onload = (e) => {
                setPreviewUrls((prev) => [...prev, e.target?.result as string])
            }
            reader.readAsDataURL(file)
        })
    }

    const removeImage = (index: number) => {
        // Calculate how many existing images were initially present (before any removals)
        // Actually, we can just look at `previewUrls`.
        // The `previewUrls` contains [existing_preserved..., new_previews...]
        // BUT, if we delete an existing one, the indices shift.
        // It's safer to use the state we just added `existingImages`.

        // Current state of previewUrls matches UI.
        // If index < existingImages.length, we are removing an existing image from the state.
        // Wait, if I remove existing image at index 0, existingImages becomes length-1.
        // So the "boundary" between existing and new shifts.

        // Let's rely on the fact that `previewUrls` is constructed from `existingImages` + previews of `selectedImages`.
        // We need to know which part of `previewUrls` corresponds to `existingImages`.
        // The issue is `selectedImages` doesn't have URLs until we read them. `previewUrls` mixes them.

        // Let's assume: previewUrls = [...existingImages, ...newPreviews]
        // If we remove from existingImages, we update existingImages AND previewUrls.
        // If we remove from newPreviews, we update selectedImages AND previewUrls.

        if (index < existingImages.length) {
            // Removing an existing image
            setExistingImages((prev) => prev.filter((_, i) => i !== index))
            setPreviewUrls((prev) => prev.filter((_, i) => i !== index))
        } else {
            // Removing a new image
            const newIndex = index - existingImages.length
            setSelectedImages((prev) => prev.filter((_, i) => i !== newIndex))
            setPreviewUrls((prev) => prev.filter((_, i) => i !== index))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        setError(null)

        try {
            // 验证必填字段
            if (!formData.name.trim()) {
                throw new Error('请输入宠物名称')
            }
            if (!formData.location.trim()) {
                throw new Error('请输入所在地区')
            }

            let petId: string = pet?.id || ''
            let newImageUrls: string[] = []

            // If creating, we need to create first to get ID for image upload path
            if (mode === 'create') {
                const result = await createPet(formData)
                if (result.error) {
                    throw new Error(result.error)
                }
                petId = result.data.id
            }

            // Upload new images if any
            if (selectedImages.length > 0) {
                const imageFormData = new FormData()
                selectedImages.forEach((file) => {
                    imageFormData.append('images', file)
                })
                // Use the petId (either from existing pet or newly created one)
                const uploadResult = await uploadPetImages(petId, imageFormData)
                if (uploadResult.urls) {
                    newImageUrls = uploadResult.urls
                }
            }

            // Final list of images
            const finalImages = [...existingImages, ...newImageUrls]

            // Update pet with final images (and other data if editing)
            // Even if creating, we do an update to set the images
            const updateResult = await updatePet(petId, {
                ...formData,
                images: finalImages
            })

            if (updateResult.error) {
                throw new Error(updateResult.error)
            }

            router.push(`/pets/${petId}`)
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : '提交失败，请重试')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
                <div className="p-4 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 rounded-xl animate-fade-in">
                    {error}
                </div>
            )}

            {/* 基本信息 */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    基本信息
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                        label="宠物名称 *"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="给它取个名字吧"
                        required
                    />
                    <Select
                        label="种类 *"
                        name="species"
                        options={speciesOptions}
                        value={formData.species}
                        onChange={handleInputChange}
                    />
                    <Input
                        label="品种"
                        name="breed"
                        value={formData.breed}
                        onChange={handleInputChange}
                        placeholder="如：金毛寻回犬"
                    />
                    <Input
                        label="年龄 (月龄)"
                        name="age"
                        type="number"
                        value={formData.age || ''}
                        onChange={handleInputChange}
                        placeholder="12"
                        min={0}
                    />
                    <Select
                        label="性别"
                        name="gender"
                        options={genderOptions}
                        value={formData.gender || ''}
                        onChange={handleInputChange}
                    />
                    <Select
                        label="体型"
                        name="size"
                        options={sizeOptions}
                        value={formData.size || ''}
                        onChange={handleInputChange}
                    />
                    <Input
                        label="所在地区 *"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="如：上海市浦东新区"
                        required
                    />
                </div>
            </div>

            {/* 健康信息 */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    健康信息
                </h3>
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            健康状况
                        </label>
                        <textarea
                            name="health_status"
                            value={formData.health_status}
                            onChange={handleInputChange}
                            rows={3}
                            placeholder="描述宠物的健康状况..."
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                        />
                    </div>

                    <div className="flex flex-wrap gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                name="vaccination_status"
                                checked={formData.vaccination_status}
                                onChange={handleInputChange}
                                className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className="text-gray-700 dark:text-gray-300">已接种疫苗</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                name="neutered"
                                checked={formData.neutered}
                                onChange={handleInputChange}
                                className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className="text-gray-700 dark:text-gray-300">已绝育</span>
                        </label>
                    </div>
                </div>
            </div>

            {/* 详细介绍 */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    详细介绍
                </h3>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={5}
                    placeholder="介绍一下这个小可爱吧，比如它的性格、喜好、习惯等..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
            </div>

            {/* 图片上传 */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    上传图片
                </h3>

                {/* 预览区域 */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                    {previewUrls.map((url, index) => (
                        <div key={index} className="relative aspect-square rounded-xl overflow-hidden group">
                            <img
                                src={url}
                                alt={`预览 ${index + 1}`}
                                className="w-full h-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                ✕
                            </button>
                        </div>
                    ))}

                    {/* 上传按钮 */}
                    {previewUrls.length < 8 && (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="aspect-square rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-600 flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-primary hover:border-primary transition-colors"
                        >
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            <span className="text-sm">添加图片</span>
                        </button>
                    )}
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelect}
                    className="hidden"
                />

                <p className="text-sm text-gray-500 dark:text-gray-400">
                    支持 JPG、PNG、WebP 格式，单张最大 5MB，最多 8 张
                </p>
            </div>

            {/* 提交按钮 */}
            <div className="flex gap-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="flex-1"
                >
                    取消
                </Button>
                <Button type="submit" isLoading={isSubmitting} className="flex-1">
                    {mode === 'create' ? '发布宠物' : '保存修改'}
                </Button>
            </div>
        </form>
    )
}
