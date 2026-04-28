
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: number
    text?: string
}

export function LoadingSpinner({ size = 24, text, className, ...props }: LoadingSpinnerProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center p-8 text-gray-500", className)} {...props}>
            <Loader2 size={size} className="animate-spin text-indigo-600 mb-2" />
            {text && <p className="text-sm font-medium">{text}</p>}
        </div>
    )
}
