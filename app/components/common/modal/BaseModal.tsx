'use client'

type BaseModalProps = {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  width?: number
}

export default function BaseModal({
  isOpen,
  onClose,
  children,
  width = 600,
}: BaseModalProps) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-md px-8 py-6"
        style={{ width }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
