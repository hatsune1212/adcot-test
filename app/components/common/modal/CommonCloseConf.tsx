'use client'

import BaseModal from './BaseModal'

type Props = {
  isOpen: boolean
  onCancel: () => void
  onExit: () => void
}

export default function CommonCloseConf({
  isOpen,
  onCancel,
  onExit,
}: Props) {
  return (
    <BaseModal isOpen={isOpen} onClose={onCancel}>
      <div className="space-y-6 text-center">
        <p>
          編集されたデータがあります。
          <br />
          保存せずに終了してもよろしいですか？
        </p>

        <div className="flex justify-center gap-4">
          <button
            className="border px-6 py-2 rounded"
            onClick={onCancel}
          >
            閉じる
          </button>

          <button
            className="bg-gray-800 text-white px-6 py-2 rounded"
            onClick={onExit}
          >
            終了する
          </button>
        </div>
      </div>
    </BaseModal>
  )
}
