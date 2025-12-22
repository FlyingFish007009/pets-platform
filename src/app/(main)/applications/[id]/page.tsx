import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getApplicationById, updateApplicationStatus } from '@/lib/actions/applications'
import { Button } from '@/components/ui/Button'
import { Metadata } from 'next'
import type { User, Pet } from '@/lib/types/database'

interface ApplicationDetailPageProps {
    params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ApplicationDetailPageProps): Promise<Metadata> {
    return { title: '申请详情 - 宠爱有家' }
}

function StatusBadge({ status }: { status: string }) {
    const statusStyles = {
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
        approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    }
    const statusLabels = {
        pending: '待审核',
        approved: '已通过',
        rejected: '已拒绝',
    }

    return (
        <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusStyles[status as keyof typeof statusStyles]}`}>
            {statusLabels[status as keyof typeof statusLabels]}
        </span>
    )
}

export default async function ApplicationDetailPage({ params }: ApplicationDetailPageProps) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect(`/login?next=/applications/${id}`)
    }

    const application = await getApplicationById(id)

    if (!application) {
        notFound()
    }

    const pet = application.pet as (Pet & { publisher?: User }) | undefined
    const applicant = application.applicant as User | undefined
    const isOwner = pet?.publisher_id === user.id
    const isApplicant = application.applicant_id === user.id

    // 只有申请者或宠物发布者可以查看
    if (!isOwner && !isApplicant) {
        return (
            <div className="py-16">
                <div className="max-w-lg mx-auto px-4 text-center">
                    <div className="text-6xl mb-4">🔒</div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        无权查看
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        您没有权限查看此申请
                    </p>
                </div>
            </div>
        )
    }

    async function handleApprove() {
        'use server'
        await updateApplicationStatus(id, 'approved')
    }

    async function handleReject() {
        'use server'
        await updateApplicationStatus(id, 'rejected')
    }

    return (
        <div className="py-8">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 面包屑 */}
                <nav className="mb-6">
                    <ol className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <li>
                            <Link href="/applications" className="hover:text-primary transition-colors">
                                领养申请
                            </Link>
                        </li>
                        <li>/</li>
                        <li className="text-gray-900 dark:text-white font-medium">
                            申请详情
                        </li>
                    </ol>
                </nav>

                <div className="space-y-6">
                    {/* 状态卡片 */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                                申请详情
                            </h1>
                            <StatusBadge status={application.status} />
                        </div>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            提交于 {new Date(application.created_at).toLocaleDateString('zh-CN', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </p>
                    </div>

                    {/* 宠物信息 */}
                    {pet && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">宠物信息</h2>
                            <Link href={`/pets/${pet.id}`} className="flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl p-2 -m-2 transition-colors">
                                <div className="w-20 h-20 rounded-xl overflow-hidden">
                                    <img
                                        src={pet.images?.[0] || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=200&fit=crop'}
                                        alt={pet.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white">{pet.name}</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {pet.breed || (pet.species === 'dog' ? '狗狗' : pet.species === 'cat' ? '猫咪' : '其他')}
                                        {' · '} 📍 {pet.location}
                                    </p>
                                </div>
                            </Link>
                        </div>
                    )}

                    {/* 申请者信息 (仅发布者可见) */}
                    {isOwner && applicant && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">申请者信息</h2>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                                    <span className="text-primary font-semibold">
                                        {applicant.full_name?.charAt(0) || 'U'}
                                    </span>
                                </div>
                                <div>
                                    <h3 className="font-medium text-gray-900 dark:text-white">
                                        {applicant.full_name || '匿名用户'}
                                    </h3>
                                    {applicant.phone && (
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            📞 {applicant.phone}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 申请内容 */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 space-y-6">
                        <h2 className="font-semibold text-gray-900 dark:text-white">申请内容</h2>

                        {application.reason && (
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">领养原因</h4>
                                <p className="text-gray-900 dark:text-white">{application.reason}</p>
                            </div>
                        )}

                        {application.living_situation && (
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">居住情况</h4>
                                <p className="text-gray-900 dark:text-white">{application.living_situation}</p>
                            </div>
                        )}

                        {application.experience && (
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">养宠经验</h4>
                                <p className="text-gray-900 dark:text-white">{application.experience}</p>
                            </div>
                        )}

                        {application.message && (
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">留言</h4>
                                <p className="text-gray-900 dark:text-white">{application.message}</p>
                            </div>
                        )}
                    </div>

                    {/* 操作按钮 (仅发布者且待审核状态) */}
                    {isOwner && application.status === 'pending' && (
                        <div className="flex gap-4">
                            <form action={handleReject} className="flex-1">
                                <Button type="submit" variant="outline" className="w-full">
                                    拒绝申请
                                </Button>
                            </form>
                            <form action={handleApprove} className="flex-1">
                                <Button type="submit" className="w-full">
                                    批准申请
                                </Button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
