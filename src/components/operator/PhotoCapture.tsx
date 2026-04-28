import { useState, useRef } from 'react'
import { Camera, Upload, X } from 'lucide-react'

interface PhotoCaptureProps {
    onPhotoCapture: (dataUrl: string | null) => void
    currentPhoto?: string | null
}

export function PhotoCapture({ onPhotoCapture, currentPhoto }: PhotoCaptureProps) {
    const [photo, setPhoto] = useState<string | null>(currentPhoto || null)
    const [showCamera, setShowCamera] = useState(false)
    const videoRef = useRef<HTMLVideoElement>(null)
    const streamRef = useRef<MediaStream | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            })
            streamRef.current = stream
            if (videoRef.current) {
                videoRef.current.srcObject = stream
            }
            setShowCamera(true)
        } catch (err) {
            console.error('Error accessing camera:', err)
            alert('No se pudo acceder a la cámara. Intenta subir una imagen.')
        }
    }

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop())
            streamRef.current = null
        }
        setShowCamera(false)
    }

    const capturePhoto = () => {
        if (!videoRef.current) return

        const canvas = document.createElement('canvas')
        canvas.width = videoRef.current.videoWidth
        canvas.height = videoRef.current.videoHeight
        const ctx = canvas.getContext('2d')
        if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0)
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7)
            setPhoto(dataUrl)
            onPhotoCapture(dataUrl)
            stopCamera()
        }
    }

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const dataUrl = event.target?.result as string
            setPhoto(dataUrl)
            onPhotoCapture(dataUrl)
        }
        reader.readAsDataURL(file)
    }

    const clearPhoto = () => {
        setPhoto(null)
        onPhotoCapture(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
                Fotografía del daño (opcional)
            </label>

            {showCamera ? (
                <div className="relative rounded-lg overflow-hidden bg-black">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full max-h-64 object-contain"
                    />
                    <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
                        <button
                            type="button"
                            onClick={capturePhoto}
                            className="px-6 py-2 bg-white text-gray-900 rounded-full font-medium shadow-lg"
                        >
                            Capturar
                        </button>
                        <button
                            type="button"
                            onClick={stopCamera}
                            className="px-4 py-2 bg-red-500 text-white rounded-full"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>
            ) : photo ? (
                <div className="relative">
                    <img
                        src={photo}
                        alt="Foto capturada"
                        className="w-full max-h-48 object-contain rounded-lg border"
                    />
                    <button
                        type="button"
                        onClick={clearPhoto}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"
                    >
                        <X size={16} />
                    </button>
                </div>
            ) : (
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={startCamera}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600"
                    >
                        <Camera size={24} />
                        <span>Tomar foto</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600"
                    >
                        <Upload size={24} />
                        <span>Subir imagen</span>
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                    />
                </div>
            )}
        </div>
    )
}
