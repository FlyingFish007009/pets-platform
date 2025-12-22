import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getMyApplications, getReceivedApplications } from '@/lib/actions/applications'
import { Button } from '@/components/ui/Button'
import { Metadata } from 'next'
import type { AdoptionApplication, Pet } from '@/lib/types/database'

export const metadata: Metadata = {
    title: '我的申请 - 宠爱有家',
    description: '查看您的领养申请状态',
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
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusStyles[status as keyof typeof statusStyles]}`}>
            {statusLabels[status as keyof typeof statusLabels]}
        </span>
    )
}

function ApplicationCard({ application, type }: { application: AdoptionApplication; type: 'sent' | 'received' }) {
    const pet = application.pet as Pet | undefined

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-start gap-4">
                {/* 宠物图片 */}
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                        src={pet?.images?.[0] || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=200&fit=crop'}
                        alt={pet?.name || '宠物'}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* 申请信息 */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                {pet?.name || '未知宠物'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {pet?.breed || (pet?.species === 'dog' ? '狗狗' : pet?.species === 'cat' ? '猫咪' : '其他')}
                                {' · '} 📍 {pet?.location}
                            </p>
                        </div>
                        <StatusBadge status={application.status} />
                    </div>

                    {application.reason && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-3 line-clamp-2">
                            {application.reason}
                        </p>
                    )}

                    <div className="flex items-center justify-between mt-4">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(application.created_at).toLocaleDateString('zh-CN')}
                        </span>
                        <Link href={`/applications/${application.id}`}>
                            <Button variant="ghost" size="sm">
                                查看详情
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default async function ApplicationsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login?next=/applications')
    }

    const [myApplications, receivedApplications] = await Promise.all([
        getMyApplications(),
        getReceivedApplications(),
    ])

    return (
        <div className="py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        领养申请
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        管理您的领养申请和收到的申请
                    </p>
                </div>

                {/* 我发出的申请 */}
                <section className="mb-12">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                        我的申请
                    </h2>
                    {myApplications.length === 0 ? (
                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-8 text-center">
                            <div className="text-4xl mb-3">📝</div>
                            <p className="text-gray-600 dark:text-gray-400">
                                您还没有申请领养任何宠物
                            </p>
                            <Link href="/pets" className="mt-4 inline-block">
                                <Button>浏览宠物</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {myApplications.map((application) => (
                                <ApplicationCard key={application.id} application={application} type="sent" />
                            ))}
                        </div>
                    )}
                </section>

                {/* 收到的申请 */}
                {receivedApplications.length > 0 && (
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                            收到的申请
                        </h2>
                        <div className="space-y-4">
                            {receivedApplications.map((application) => (
                                <ApplicationCard key={application.id} application={application} type="received" />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    )
}
