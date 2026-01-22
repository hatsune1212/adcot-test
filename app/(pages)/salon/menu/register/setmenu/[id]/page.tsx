"use client";

import { useParams, useRouter } from "next/navigation";
import { DUMMY_SET_MENUS } from "../../../_utils/menuStorage";

export default function SetMenuDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const setMenu = DUMMY_SET_MENUS.find((m) => m.id === params.id);

  if (!setMenu) {
    return (
      <div className="page-content">
        <div className="card text-m-medium text-center text-gray-500">
          メニューが見つかりません
        </div>
        <div className="flex justify-end">
          <button className="button-secondary px-6" onClick={() => router.back()}>
            戻る
          </button>
        </div>
      </div>
    );
  }

  const { menu, salon } = setMenu;

  return (
  <div className="page-content gap-4 text-m-medium">
    <div className="list-title-row">
      <div className="icon-square" />
      <h2 className="list-title">セットメニュー詳細</h2>
    </div>

    <div className="card p-7">
      <div className="flex items-center gap-2 pb-1">
        <div className="icon-square" />
        <div className="text-m-bold">メニュー情報</div>
      </div>

      <div className="grid gap-y-5 pt-3 px-5">
        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">メニュー名</div>
          <div>{menu.name}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニュータグ</div>
          <div className="flex flex-col gap-4">
            <div>
              <div className="text-s-medium text-gray-500 mb-2">
                サロンメニュー
              </div>
              <div className="tag-list">
                {menu.tags.salon.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {menu.tags.esthetic.length > 0 && (
              <div>
                <div className="text-s-medium text-gray-500 mb-2">
                  エステメニュー
                </div>
                <div className="tag-list">
                  {menu.tags.esthetic.map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">料金（税込）</div>
          <div>¥ {menu.price.toLocaleString()}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">施術時間目安</div>
          <div>{menu.duration}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニュー説明文</div>
          <div className="leading-relaxed">{menu.description}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニュー画像</div>
          <div className="serviceImages">
            {menu.images.map((_, i) => (
              <div key={i} className="serviceImage">
                サービス画像
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニューの注意事項</div>
          <div className="leading-relaxed whitespace-pre-line">
            {menu.notice}
          </div>
        </div>
      </div>
    </div>

    <div className="card p-7">
      <div className="flex items-center gap-2 pb-1">
        <div className="icon-square" />
        <div className="text-m-bold">サロン情報</div>
      </div>

      <div className="grid gap-y-5 pt-3 px-5">
        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">サロン名</div>
          <div>{salon.name}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">住所</div>
          <div>
            <div>〒{salon.zip}</div>
            <div>{salon.address}</div>
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">最寄駅設定</div>
          <div>{salon.stations}</div>
        </div>
      </div>
    </div>

    <div className="flex justify-end">
      <button className="button-secondary px-6" onClick={() => router.back()}>
        閉じる
      </button>
    </div>
  </div>
);
}
