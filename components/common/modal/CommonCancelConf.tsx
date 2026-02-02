'use client'

import BaseModal from './BaseModal'

type Props = {
  isOpen: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function CommonCancelConf({
  isOpen,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <BaseModal isOpen={isOpen} onClose={onCancel}>
      <div className="space-y-6 text-center">
        <p>予約をキャンセルしてもよろしいですか？</p>

        <div className="flex justify-center gap-4">
          <button
            className="border px-6 py-2 rounded"
            onClick={onCancel}
          >
            閉じる
          </button>

          <button
            className="bg-blue-600 text-white px-6 py-2 rounded"
            onClick={onConfirm}
          >
            キャンセルする
          </button>
        </div>
      </div>
    </BaseModal>
  )
}
