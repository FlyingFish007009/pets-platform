import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getMyPets } from '@/lib/actions/pets'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PetCard } from '@/components/pets/PetCard'
import Link from 'next/link'
import { Metadata } from 'next'
import { revalidatePath } from 'next/cache'

export const metadata: Metadata = {
    title: '个人资料 - 宠爱有家',
    description: '管理您的个人资料',
}

async function updateProfile(formData: FormData) {
    'use server'

    const supabase = (await import('@/lib/supabase/server')).createClient()
    const client = await supabase

    const { data: { user } } = await client.auth.getUser()
    if (!user) return

    const fullName = formData.get('fullName') as string
    const phone = formData.get('phone') as string
    const address = formData.get('address') as string
    const bio = formData.get('bio') as string

    await client.from('users').upsert({
        id: user.id,
        full_name: fullName,
        phone,
        address,
        bio,
        updated_at: new Date().toISOString(),
    })

    revalidatePath('/profile')
}

export default async function ProfilePage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login?next=/profile')
    }

    // 获取用户扩展信息
    const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

    const myPets = await getMyPets()

    return (
        <div className="py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        个人资料
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        管理您的账户信息
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 左侧：个人信息 */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* 账户信息 */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">账户信息</h3>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                                    {profile?.avatar_url ? (
                                        <img
                                            src={profile.avatar_url}
                                            alt={profile.full_name || '用户'}
                                            className="w-full h-full rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-primary font-bold text-2xl">
                                            {(profile?.full_name || user.email)?.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white">
                                        {profile?.full_name || '未设置昵称'}
                                    </h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 编辑资料表单 */}
                        <form action={updateProfile} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-6">编辑资料</h3>
                            <div className="space-y-4">
                                <Input
                                    label="昵称"
                                    name="fullName"
                                    defaultValue={profile?.full_name || ''}
                                    placeholder="您的称呼"
                                />
                                <Input
                                    label="手机号"
                                    name="phone"
                                    type="tel"
                                    defaultValue={profile?.phone || ''}
                                    placeholder="联系电话"
                                />
                                <Input
                                    label="地址"
                                    name="address"
                                    defaultValue={profile?.address || ''}
                                    placeholder="您的地址"
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                        个人简介
                                    </label>
                                    <textarea
                                        name="bio"
                                        rows={3}
                                        defaultValue={profile?.bio || ''}
                                        placeholder="介绍一下自己..."
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                                    />
                                </div>
                                <Button type="submit" className="w-full">
                                    保存修改
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* 右侧：我的发布 */}
                    <div>
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-gray-900 dark:text-white">我的发布</h3>
                                <Link href="/publish">
                                    <Button size="sm">发布新宠物</Button>
                                </Link>
                            </div>

                            {myPets.length === 0 ? (
                                <div className="text-center py-8">
                                    <div className="text-4xl mb-3">🐾</div>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                        还没有发布任何宠物
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {myPets.slice(0, 3).map((pet) => (
                                        <Link
                                            key={pet.id}
                                            href={`/pets/${pet.id}`}
                                            className="flex items-center gap-3 p-2 -mx-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            <div className="w-12 h-12 rounded-lg overflow-hidden">
                                                <img
                                                    src={pet.images?.[0] || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=100&fit=crop'}
                                                    alt={pet.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-medium text-gray-900 dark:text-white truncate">
                                                    {pet.name}
                                                </h4>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {pet.status === 'available' ? '待领养' : pet.status === 'pending' ? '申请中' : '已领养'}
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                    {myPets.length > 3 && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                                            还有 {myPets.length - 3} 只宠物...
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
