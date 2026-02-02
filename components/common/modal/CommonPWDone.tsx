'use client'

import BaseModal from './BaseModal'

type Props = {
  isOpen: boolean
  onGoLogin: () => void
}

export default function CommonPWDone({
  isOpen,
  onGoLogin,
}: Props) {
  return (
    <BaseModal isOpen={isOpen} onClose={onGoLogin}>
      <div className="space-y-6 text-center">
        <p>PWが更新されました</p>

        <button
          className="border px-6 py-2 rounded"
          onClick={onGoLogin}
        >
          ログイン画面へ戻る
        </button>
      </div>
    </BaseModal>
  )
}
