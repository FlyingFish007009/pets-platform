'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { useState, useCallback } from 'react'

const speciesOptions = [
    { value: '', label: '所有种类' },
    { value: 'dog', label: '🐕 狗狗' },
    { value: 'cat', label: '🐈 猫咪' },
    { value: 'other', label: '🐾 其他' },
]

const genderOptions = [
    { value: '', label: '所有性别' },
    { value: 'male', label: '♂ 公' },
    { value: 'female', label: '♀ 母' },
]

const sizeOptions = [
    { value: '', label: '所有体型' },
    { value: 'small', label: '小型' },
    { value: 'medium', label: '中型' },
    { value: 'large', label: '大型' },
]

const ageOptions = [
    { value: '', label: '所有年龄' },
    { value: '0-12', label: '幼年 (1岁以下)' },
    { value: '12-36', label: '青年 (1-3岁)' },
    { value: '36-84', label: '成年 (3-7岁)' },
    { value: '84+', label: '老年 (7岁以上)' },
]

interface PetFilterProps {
    className?: string
}

export function PetFilter({ className }: PetFilterProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [species, setSpecies] = useState(searchParams.get('species') || '')
    const [gender, setGender] = useState(searchParams.get('gender') || '')
    const [size, setSize] = useState(searchParams.get('size') || '')
    const [age, setAge] = useState(searchParams.get('age') || '')
    const [location, setLocation] = useState(searchParams.get('location') || '')

    const applyFilters = useCallback(() => {
        const params = new URLSearchParams()

        if (species) params.set('species', species)
        if (gender) params.set('gender', gender)
        if (size) params.set('size', size)
        if (age) params.set('age', age)
        if (location) params.set('location', location)

        const search = searchParams.get('search')
        if (search) params.set('search', search)

        router.push(`/pets?${params.toString()}`)
    }, [species, gender, size, age, location, router, searchParams])

    const clearFilters = () => {
        setSpecies('')
        setGender('')
        setSize('')
        setAge('')
        setLocation('')
        router.push('/pets')
    }

    const hasActiveFilters = species || gender || size || age || location

    return (
        <div className={className}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">筛选条件</h3>
                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-sm text-primary hover:text-primary-dark transition-colors"
                        >
                            清除筛选
                        </button>
                    )}
                </div>

                <div className="space-y-4">
                    <Select
                        label="种类"
                        options={speciesOptions}
                        value={species}
                        onChange={(e) => setSpecies(e.target.value)}
                    />

                    <Select
                        label="性别"
                        options={genderOptions}
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                    />

                    <Select
                        label="体型"
                        options={sizeOptions}
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                    />

                    <Select
                        label="年龄"
                        options={ageOptions}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            地区
                        </label>
                        <input
                            type="text"
                            placeholder="输入城市名称"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                    </div>

                    <Button onClick={applyFilters} className="w-full">
                        应用筛选
                    </Button>
                </div>
            </div>
        </div>
    )
}
