'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { submitApplication } from '@/lib/actions/applications'
import type { ApplicationFormData } from '@/lib/types/database'

interface ApplicationFormProps {
    petId: string
    petName: string
    onSuccess?: () => void
    onCancel?: () => void
}

export function ApplicationForm({ petId, petName, onSuccess, onCancel }: ApplicationFormProps) {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [formData, setFormData] = useState<ApplicationFormData>({
        message: '',
        living_situation: '',
        experience: '',
        reason: '',
    })

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        setError(null)

        try {
            if (!formData.reason.trim()) {
                throw new Error('请填写领养原因')
            }

            const result = await submitApplication(petId, formData)
            if (result.error) {
                throw new Error(result.error)
            }

            onSuccess?.()
            router.push('/applications')
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : '提交失败，请重试')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    申请领养 {petName}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    请认真填写以下信息，帮助发布者了解您
                </p>
            </div>

            {error && (
                <div className="p-4 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 rounded-xl animate-fade-in">
                    {error}
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    领养原因 *
                </label>
                <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="为什么想要领养这只宠物？"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    居住情况
                </label>
                <textarea
                    name="living_situation"
                    value={formData.living_situation}
                    onChange={handleInputChange}
                    rows={2}
                    placeholder="您的住房类型、面积、是否允许养宠物等"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    养宠经验
                </label>
                <textarea
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    rows={2}
                    placeholder="您之前是否养过宠物？有什么经验？"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    给发布者的留言
                </label>
                <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={2}
                    placeholder="还有什么想说的..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
            </div>

            <div className="flex gap-4 pt-4">
                {onCancel && (
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                        取消
                    </Button>
                )}
                <Button type="submit" isLoading={isSubmitting} className="flex-1">
                    提交申请
                </Button>
            </div>
        </form>
    )
}
