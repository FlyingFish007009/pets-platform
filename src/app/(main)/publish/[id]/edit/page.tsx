import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getPetById } from '@/lib/actions/pets'
import { PetForm } from '@/components/pets/PetForm'
import { Metadata } from 'next'

interface EditPageProps {
    params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: EditPageProps): Promise<Metadata> {
    const { id } = await params
    const pet = await getPetById(id)

    return {
        title: pet ? `编辑 ${pet.name} - 宠爱有家` : '宠物未找到 - 宠爱有家',
    }
}

export default async function EditPage({ params }: EditPageProps) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect(`/login?next=/publish/${id}/edit`)
    }

    const pet = await getPetById(id)

    if (!pet) {
        notFound()
    }

    // 检查是否是发布者
    if (pet.publisher_id !== user.id) {
        return (
            <div className="py-16">
                <div className="max-w-lg mx-auto px-4 text-center">
                    <div className="text-6xl mb-4">🔒</div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        无权编辑
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        您只能编辑自己发布的宠物信息
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="py-8">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        编辑宠物信息
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        更新 {pet.name} 的信息
                    </p>
                </div>

                <PetForm pet={pet} mode="edit" />
            </div>
        </div>
    )
}
