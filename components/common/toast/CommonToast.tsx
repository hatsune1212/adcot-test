'use client'

type Props = {
  message: string
  onClose: () => void
}

export default function CommonToast({ message, onClose }: Props) {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-black text-white px-4 py-2 rounded flex items-center gap-2">
        <span>{message}</span>
        <button onClick={onClose}>×</button>
      </div>
    </div>
  )
}
