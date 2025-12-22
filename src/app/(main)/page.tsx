import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { HeroCarousel } from '@/components/ui/HeroCarousel'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: '宠爱有家 - 让每一个生命都拥有温暖的家',
    description: '宠爱有家是一个现代化的宠物领养平台，连接待领养宠物与有爱心的领养者。浏览可爱的宠物，开始您的领养之旅。',
}

// Hero 轮播图片
const heroImages = [
    { url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&h=600&fit=crop', alt: '可爱的狗狗' },
    { url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&h=600&fit=crop', alt: '可爱的猫咪' },
    { url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&h=600&fit=crop', alt: '狗狗等待领养' },
    { url: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&h=600&fit=crop', alt: '猫咪等待领养' },
    { url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&h=600&fit=crop', alt: '金毛犬' },
]

// 模拟的特色宠物数据
const featuredPets = [
    {
        id: '1',
        name: '豆豆',
        species: 'dog',
        breed: '金毛寻回犬',
        age: 24,
        gender: 'male',
        location: '上海',
        image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop',
    },
    {
        id: '2',
        name: '咪咪',
        species: 'cat',
        breed: '英国短毛猫',
        age: 12,
        gender: 'female',
        location: '北京',
        image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop',
    },
    {
        id: '3',
        name: '旺财',
        species: 'dog',
        breed: '柯基犬',
        age: 18,
        gender: 'male',
        location: '深圳',
        image: 'https://images.unsplash.com/photo-1612774412771-005ed8e861d2?w=400&h=400&fit=crop',
    },
    {
        id: '4',
        name: '小白',
        species: 'cat',
        breed: '布偶猫',
        age: 8,
        gender: 'female',
        location: '广州',
        image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400&h=400&fit=crop',
    },
]

// 领养流程步骤
const adoptionSteps = [
    {
        icon: '🔍',
        title: '浏览宠物',
        description: '在我们的平台上浏览各种可爱的待领养宠物',
    },
    {
        icon: '📝',
        title: '提交申请',
        description: '填写领养申请表，让我们了解您的情况',
    },
    {
        icon: '💬',
        title: '沟通确认',
        description: '与宠物发布者沟通，确认领养意向',
    },
    {
        icon: '🏠',
        title: '接回新家',
        description: '完成手续，迎接您的新家庭成员',
    },
]

// 平台统计数据
const stats = [
    { number: '2,000+', label: '待领养宠物' },
    { number: '5,000+', label: '成功领养' },
    { number: '10,000+', label: '注册用户' },
    { number: '50+', label: '合作机构' },
]

export default function HomePage() {
    return (
        <div className="bg-background">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-20 lg:py-32">
                {/* 背景装饰 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8 text-center lg:text-left">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                                给一个小生命{' '}
                                <span className="gradient-text">一个温暖的家</span>
                            </h1>
                            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl">
                                宠爱有家连接待领养宠物与有爱心的领养者。开始您的领养之旅，为一个可爱的生命提供一个充满爱的家。
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                                <Link href="/pets">
                                    <Button size="lg" className="w-full sm:w-auto">
                                        开始浏览宠物
                                    </Button>
                                </Link>
                                <Link href="/register">
                                    <Button variant="outline" size="lg" className="w-full sm:w-auto">
                                        加入我们
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Hero 图片轮播 */}
                        <div className="hidden lg:block aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                            <HeroCarousel images={heroImages} autoPlayInterval={4000} />
                        </div>
                    </div>
                </div>
            </section>

            {/* 统计数据 */}
            <section className="py-16 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat) => (
                            <div key={stat.label} className="text-center">
                                <div className="text-3xl md:text-4xl font-bold gradient-text">
                                    {stat.number}
                                </div>
                                <div className="mt-2 text-gray-600 dark:text-gray-400">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 特色宠物 */}
            <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                            遇见您的新朋友
                        </h2>
                        <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
                            这些可爱的毛孩子正在等待一个温暖的家
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {featuredPets.map((pet) => (
                            <Link
                                key={pet.id}
                                href={`/pets/${pet.id}`}
                                className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md card-hover"
                            >
                                <div className="aspect-square overflow-hidden">
                                    <img
                                        src={pet.image}
                                        alt={pet.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                </div>
                                <div className="p-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {pet.name}
                                        </h3>
                                        <span className="text-2xl">
                                            {pet.species === 'dog' ? '🐕' : '🐈'}
                                        </span>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                        {pet.breed}
                                    </p>
                                    <div className="flex items-center gap-3 mt-3 text-sm text-gray-500 dark:text-gray-400">
                                        <span>{pet.age < 12 ? `${pet.age}月龄` : `${Math.floor(pet.age / 12)}岁`}</span>
                                        <span>•</span>
                                        <span>{pet.gender === 'male' ? '♂ 公' : '♀ 母'}</span>
                                        <span>•</span>
                                        <span>📍 {pet.location}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="text-center mt-10">
                        <Link href="/pets">
                            <Button variant="outline" size="lg">
                                查看更多宠物
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* 领养流程 */}
            <section className="py-20 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                            简单四步，开启爱的旅程
                        </h2>
                        <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
                            我们让领养过程变得简单透明
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {adoptionSteps.map((step, index) => (
                            <div
                                key={step.title}
                                className="relative text-center p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl"
                            >
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center text-3xl">
                                    {step.icon}
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    {step.title}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                    {step.description}
                                </p>
                                {index < adoptionSteps.length - 1 && (
                                    <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gray-200 dark:bg-gray-700" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-primary to-secondary">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                        准备好迎接您的新家人了吗？
                    </h2>
                    <p className="text-xl text-white/90 mb-8">
                        加入我们，成为有爱的领养者，或者发布您的爱宠信息
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/pets">
                            <Button
                                size="lg"
                                className="w-full sm:w-auto bg-white text-primary hover:bg-gray-100"
                            >
                                浏览待领养宠物
                            </Button>
                        </Link>
                        <Link href="/publish">
                            <Button
                                variant="outline"
                                size="lg"
                                className="w-full sm:w-auto border-white text-white hover:bg-white/10"
                            >
                                发布领养信息
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    )
}
