import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PetForm } from '@/components/pets/PetForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: '发布宠物 - 宠爱有家',
    description: '发布待领养宠物信息，让更多人看到',
}

export default async function PublishPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login?next=/publish')
    }

    return (
        <div className="py-8">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        发布宠物
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        填写宠物信息，帮助它找到一个温暖的家
                    </p>
                </div>

                <PetForm mode="create" />
            </div>
        </div>
    )
}
