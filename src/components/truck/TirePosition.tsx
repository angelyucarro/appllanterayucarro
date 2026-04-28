import { cn } from "@/lib/utils"

interface TirePositionProps {
    position: string
    status?: 'good' | 'fair' | 'poor' | 'critical' | 'empty'
    label?: string
    onClick?: () => void
    depth?: number
    isSpare?: boolean
    isSelected?: boolean
}

export function TirePosition({ position, status = 'empty', onClick, depth, isSpare, isSelected }: TirePositionProps) {
    const statusColors = {
        good: 'bg-green-500 border-green-600',
        fair: 'bg-yellow-400 border-yellow-500',
        poor: 'bg-orange-500 border-orange-600',
        critical: 'bg-red-500 border-red-600',
        empty: 'bg-gray-200 border-gray-300'
    }

    return (
        <div
            className={cn(
                "flex flex-col items-center gap-1 cursor-pointer transition-transform hover:scale-105",
                isSpare && "ml-4"
            )}
            onClick={onClick}
        >
            <div
                className={cn(
                    "w-12 h-8 rounded-md border-2 shadow-sm flex items-center justify-center relative",
                    statusColors[status],
                    isSelected && "ring-4 ring-indigo-500 ring-offset-2 scale-110"
                )}
            >
                <span className="text-xs font-bold text-white drop-shadow-md">{position}</span>
            </div>
            {depth !== undefined && (
                <span className="text-[10px] font-medium text-gray-600">{depth}mm</span>
            )}
        </div>
    )
}
