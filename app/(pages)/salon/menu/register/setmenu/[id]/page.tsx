"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSetMenuDetail } from "@/actions/salon/menu";
import type { SetMenuDetail } from "@/actions/salon/types";

export default function SetMenuDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [setMenu, setSetMenu] = useState<SetMenuDetail | null>(null);

  useEffect(() => {
    const menuId = Number(params.id);
    if (!Number.isInteger(menuId) || menuId <= 0) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      const response = await getSetMenuDetail(menuId);
      setLoading(false);
      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "メニューの取得に失敗しました。");
        return;
      }
      setSetMenu(response.data);
    };

    load();
  }, [params.id]);

  if (loading) {
    return (
      <div className="page-content">
        <div className="card text-m-medium text-center text-gray-500">
          読み込み中...
        </div>
      </div>
    );
  }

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
          <div>{setMenu.menuName}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニュータグ</div>
          <div className="flex flex-col gap-4">
            <div>
              <div className="text-s-medium text-gray-500 mb-2">
                サロンメニュー
              </div>
              <div className="tag-list">
                {setMenu.tags.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {setMenu.tags.length === 0 && (
              <div className="text-s-medium text-gray-400">
                タグ未設定
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">料金（税込）</div>
          <div>
            {setMenu.price != null
              ? `¥ ${setMenu.price.toLocaleString()}`
              : "—"}
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">施術時間目安</div>
          <div>
            {setMenu.durationMin != null ? `${setMenu.durationMin}分` : "—"}
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニュー説明文</div>
          <div className="leading-relaxed">
            {setMenu.description || "—"}
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニュー画像</div>
          <div className="serviceImages">
            {setMenu.images.length === 0 ? (
              <div className="text-gray-400">画像未登録</div>
            ) : (
              setMenu.images.map((_, i) => (
                <div key={i} className="serviceImage">
                  サービス画像
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">メニューの注意事項</div>
          <div className="leading-relaxed whitespace-pre-line">
            {setMenu.notice || "—"}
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
          <div>{setMenu.salonName}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="pl-2 text-gray-600 pt-1">住所</div>
          <div>
            <div>{setMenu.address}</div>
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="pl-2 text-gray-600">最寄駅設定</div>
          <div>{setMenu.stations}</div>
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
