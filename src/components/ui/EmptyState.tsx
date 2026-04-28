
import { FolderOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string
    description: string
    action?: React.ReactNode
    icon?: React.ElementType
}

export function EmptyState({ title, description, action, icon: Icon = FolderOpen, className, ...props }: EmptyStateProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-gray-200 rounded-lg bg-gray-50", className)} {...props}>
            <div className="bg-white p-3 rounded-full mb-4 shadow-sm">
                <Icon size={32} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
            <p className="text-gray-500 mb-6 max-w-sm">{description}</p>
            {action && (
                <div>
                    {action}
                </div>
            )}
        </div>
    )
}
