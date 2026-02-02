'use client'

import BaseModal from './BaseModal'

type Props = {
  isOpen: boolean
  messages: string[]
  onClose: () => void
}

export default function CommonErrorModal({
  isOpen,
  messages,
  onClose,
}: Props) {
  return (
    <BaseModal isOpen={isOpen} onClose={onClose}>
      <div className="space-y-6 text-center">
        <div className="text-red-600 space-y-1">
          {messages.map((msg, i) => (
            <p key={i}>{msg}</p>
          ))}
        </div>

        <button
          className="border px-6 py-2 rounded"
          onClick={onClose}
        >
          閉じる
        </button>
      </div>
    </BaseModal>
  )
}
