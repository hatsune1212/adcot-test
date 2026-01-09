"use client";

export default function LoginPage() {
  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content gap-6">
          <div className="card gap-6">
            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">
                  メールアドレス / ログインID
                </label>
                <span className="tag-required">必須</span>
              </div>
              <input type="text" className="input w-full" />
            </div>

            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">パスワード</label>
                <span className="tag-required">必須</span>
              </div>
              <input type="password" className="input w-full" />
            </div>
          </div>

          <button className="button-primary text-m-bold">ログイン</button>

          <div className="text-center text-m-medium underline">
            パスワードをお忘れの方はこちらから
          </div>
        </div>
      </div>
    </div>
  );
}
