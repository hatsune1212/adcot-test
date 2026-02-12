'use client'

import BaseModal from './BaseModal'

type Props = {
  isOpen: boolean
  onCancel: () => void
  onDelete: () => void
}

export default function CommonDeleteConf({
  isOpen,
  onCancel,
  onDelete,
}: Props) {
  return (
    <BaseModal isOpen={isOpen} onClose={onCancel}>
      <div className="space-y-6 text-center">
        <p>
          削除してもよろしいですか？
          <br />
          この操作は取り消せません。
        </p>

        <div className="flex justify-center gap-4">
          <button
            className="border px-6 py-2 rounded"
            onClick={onCancel}
          >
            閉じる
          </button>

          <button
            className="bg-red-600 text-white px-6 py-2 rounded"
            onClick={onDelete}
          >
            削除する
          </button>
        </div>
      </div>
    </BaseModal>
  )
}
