## ユーザーアカウント作成フロー（メール認証コード方式）

このドキュメントは、以下の要件を満たすための実装手順書です。

- **フロー方針**
  - 認証コード入力が完了したユーザーだけ、本番の `User` レコードを作成する
  - 認証コードは **`email` と紐づける**
  - 再送信ボタンで **前の認証コードを無効化／削除してから新しいコードを発行** する
  - 認証成功後に `User` を `create` し、その後ログイン画面などへ遷移する

- **対象画面 / ファイル**
  - アカウント作成画面: `app/(pages)/(user)/(public)/account/page.tsx`
  - 内容確認画面: `app/(pages)/(user)/(public)/account/confirm/page.tsx`
  - 認証コード入力画面: `app/(pages)/(user)/(public)/account/confirm/authentication/page.tsx`
  - サーバーアクション（新規作成予定）: `app/actions/user/account.ts`
  - Prisma スキーマ: `app/prisma/schema.prisma`

---

## 1. Prisma スキーマの設計変更

### 1-1. 現状の `AuthorizationCode` モデル

```173:183:app/prisma/schema.prisma
model AuthorizationCode {
  id       Int      @id @default(autoincrement())
  userId   Int      @map("user_id")
  code     String   @db.VarChar(6)
  used     Boolean  @default(false)
  expireAt DateTime @map("expire_at")

  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("authorization_code")
}
```

- 現状は `userId` と紐づいているため、**「User 作成前に認証コードを発行する」フローと相性が悪い**。
- 今回は **User 作成前にコードを発行したい** ので、`userId` 紐づけをやめて **`email` 紐づけに変更**する。

### 1-2. 変更方針

- `AuthorizationCode` から `userId` と `user` リレーションを削除する。
- 代わりに `email` カラムを追加し、認証コードをメールアドレスと紐づける。
- 1つのメールアドレスに対して同時に複数の未使用コードを持たせない運用にする（サーバーアクションで制御）。

### 1-3. 変更後イメージ（概念）

> 実際の編集は Prisma スキーマファイルで行うこと。ここでは構造のイメージのみを示す。

```prisma
model AuthorizationCode {
  id       Int      @id @default(autoincrement())
  email    String   @db.VarChar(255)
  code     String   @db.VarChar(6)
  used     Boolean  @default(false)
  expireAt DateTime @map("expire_at")

  @@map("authorization_code")
}
```

### 1-4. マイグレーションの流れ（概要）

1. `schema.prisma` を上記方針に沿って編集する。
2. 既存テーブル `authorization_code` に残っているデータをどう扱うか決める。
   - 既に使っていない／開発環境のみであれば、テーブルを一度削除して作り直してもよい。
   - 本番環境で使われている場合は、`ALTER TABLE` 相当のマイグレーションを慎重に行う。
3. `npx prisma migrate dev` などでマイグレーションを実行する。

---

## 2. サーバーアクションの設計

### 2-1. 実装するアクション一覧（案）

`app/actions/user/account.ts` に以下の 2 つのアクションを定義する想定。

1. **`sendUserEmailVerificationCode`**
   - 認証コード送信ボタン（`/account/confirm`）および再送ボタン（`/account/confirm/authentication`）から呼び出す。
   - 処理内容
     - 対象メールアドレスに対して、既存の未使用コードを `deleteMany` で削除（または `updateMany` で `used = true` にする）。
     - 新しい 6 桁コードを生成する。
     - `expireAt` を現在時刻 + 一定時間（例: 10分）でセットして `AuthorizationCode.create`。
     - メール送信処理を呼び出す。

2. **`verifyUserEmailAndCreateAccount`**
   - 認証コード入力画面（`/account/confirm/authentication`）の「次へ」ボタンから呼び出す。
   - 処理内容
     - 入力された `email` と `code` をもとに `AuthorizationCode` を検索。
       - 条件: `email`, `code`, `used = false`, `expireAt > now`
     - 見つからなければエラー応答。
     - 見つかったら `used = true` に更新。
     - そのうえで `User` テーブルに新規レコードを `create`。
       - パスワードは `bcrypt` でハッシュ化。
       - `status` は `active` で作成（メール認証済みのため）。
     - 正常終了時にログイン画面などへのリダイレクト先 URL を返す、またはクライアント側で `/login` などに遷移させる。

### 2-2. 型とレスポンス方針

- 既存の `userLogin` などと同じく、`AdcotResponse<T>` を返す形に揃えると一貫性が保てる。
- 例（概念レベル）:
  - `sendUserEmailVerificationCode(email: string): Promise<AdcotResponse<never>>`
  - `verifyUserEmailAndCreateAccount(payload: { email: string; code: string; password: string; ... }): Promise<AdcotResponse<never>>`

---

## 3. 画面ごとの実装手順

### 3-1. アカウント作成ページ (`account/page.tsx`)

#### 役割

- ユーザー情報（名前 / 誕生日 / メール / パスワード / 性別 / 電話番号 / 利用規約同意）をフォームで入力させる。
- 最終ステップで **確認画面** に遷移する。

#### 既存実装のポイント

- フォームは `useState` で管理されており、`handleConfirmClick` でバリデーションしたのちに、クエリパラメータとして確認画面へ渡している。

```170:182:app/(pages)/(user)/(public)/account/page.tsx
const handleConfirmClick = () => {
  const errors = validateForm();

  if (errors.length > 0) {
    setErrorMessages(errors);
    setIsErrorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const { password, passwordConfirm, agreed, ...sendData } = form;
  router.push(`/account/confirm?${new URLSearchParams(sendData as any)}`);
};
```

#### やること

- このページでは **まだサーバーアクションを呼ばない**。
- 今まで通り、確認画面にパラメータを渡すだけでよい。
- **パスワードは URL に含めていない**（`sendData` から除外している）ため、認証後に `User` を作成するときにどうパスワードを渡すか、別で設計が必要。
  - 例:
    - パスワードを `sessionStorage` に一時保存し、認証画面で読み出してサーバーアクションに渡す。
    - もしくは、確認画面から再度サーバーアクションを呼ぶ際に、`FormData` 経由でパスワードを渡すように画面構成を調整する。

> パスワードの扱いはセキュリティ上の考慮が必要なため、実装時にチームで合意してから進めること。

---

### 3-2. アカウント内容確認ページ (`account/confirm/page.tsx`)

#### 役割

- `account/page.tsx` から渡された情報を表示し、ユーザーに最終確認させる。
- 「認証コードを送信」ボタン押下時に:
  - `sendUserEmailVerificationCode` サーバーアクションを呼ぶ。
  - 成功したら `/account/confirm/authentication?email=...` に遷移する。

#### 現状の `handleSendCode`

```34:40:app/(pages)/(user)/(public)/account/confirm/page.tsx
const handleSendCode = () => {
  if (!email) return;

  router.push(
    `/account/confirm/authentication?email=${encodeURIComponent(email)}`,
  );
};
```

#### 変更イメージ

- `handleSendCode` の中で、まずサーバーアクション `sendUserEmailVerificationCode` を呼び、その結果が成功だった場合のみ認証画面へ遷移するようにする。
- エラー時はモーダルなどでエラーメッセージを表示する。

> 実装ステップ（概要）
>
> 1. `app/actions/user/account.ts` から `sendUserEmailVerificationCode` をインポート。
> 2. `handleSendCode` を `async` 関数に変更。
> 3. `await sendUserEmailVerificationCode(email)` を呼び、`code === 200` のときだけ `router.push` する。
> 4. `code !== 200` の場合はエラーメッセージを state にセットしてモーダル表示。

---

### 3-3. 認証コード入力ページ (`account/confirm/authentication/page.tsx`)

#### 役割

- 対象メールアドレスに送られた認証コードを入力させる。
- 「認証コードを再度送信する」ボタンで再送 API（`sendUserEmailVerificationCode`）を呼ぶ。
- 「次へ」ボタンで `verifyUserEmailAndCreateAccount` を呼び、成功したらアカウント作成完了としてログイン画面などに遷移する。

#### 現状のイベントハンドラ

```20:44:app/(pages)/(user)/(public)/account/confirm/authentication/page.tsx
const handleNext = () => {
  const errors: string[] = [];

  if (!code) {
    errors.push("認証コードを入力してください。");
  }

  if (errors.length > 0) {
    setErrorMessages(errors);
    setIsErrorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  router.push("/login");
};

const handleResend = () => {
  // 実際は再送API
  setToastMessage("認証コードを再送信しました。");

  setTimeout(() => {
    setToastMessage(null);
  }, 3000);
};
```

#### 変更イメージ

- `handleResend`
  - `sendUserEmailVerificationCode(email)` を呼び出し、成功時にトースト「認証コードを再送信しました。」を表示する。
  - エラー時はモーダルでエラー内容を表示する。

- `handleNext`
  - バリデーションで `code` が空でないことをチェック（現状通り）。
  - 追加で `verifyUserEmailAndCreateAccount` を呼び、`email` と `code`（および必要ならその他登録情報）を渡す。
  - 成功時に `router.push("/login")` などへ遷移する。
  - エラー時はエラーメッセージをモーダルで表示する。

> ここで `User` 作成に必要な項目（名前／生年月日／性別／電話番号／パスワードなど）をどう渡すかは、アプリ全体の設計によって決まる。
> 代表的な方法:
>
> - 認証画面に遷移する際に、`sessionStorage` や `localStorage` に登録情報を一時保存しておき、サーバーアクション呼び出し時にフロントから一緒に送る。
> - あるいは、認証画面自体を `server actions` 対応のフォームにして、`<form action={verifyUserEmailAndCreateAccount}>` の形で登録情報をすべて `FormData` として渡す。

---

## 4. サーバーアクションの詳細設計（擬似コード）

### 4-1. 認証コード送信アクション `sendUserEmailVerificationCode`

> ファイル: `app/actions/user/account.ts`

**役割**

- 同一メールアドレス宛に、常に最新の 1 件だけ未使用の認証コードを持たせる。
- 認証コードを生成し、DB に保存し、メール送信を行う。

**処理の流れ（擬似コード）**

```ts
"use server";

import { prisma } from "./prisma";
import { AdcotResponse } from "../Response";
// import { sendMail } from "@/lib/mail"; // メール送信ロジック（例）

export async function sendUserEmailVerificationCode(
  email: string,
): Promise<AdcotResponse<never>> {
  // 1. メールアドレスのバリデーション（形式チェックなど）

  // 2. 既存の未使用コードを無効化 or 削除
  await prisma.authorizationCode.deleteMany({
    where: {
      email,
    },
  });

  // 3. 新しい 6 桁コードを生成
  const code = generate6DigitsCode(); // 例: 000000〜999999

  // 4. 期限を設定（例: 10分後）
  const expireAt = new Date(Date.now() + 10 * 60 * 1000);

  // 5. DB に保存
  await prisma.authorizationCode.create({
    data: {
      email,
      code,
      expireAt,
    },
  });

  // 6. メール送信
  // await sendMail({ to: email, subject: "...", text: `認証コード: ${code}` });

  return {
    code: 200,
    data: null,
    message: null,
  };
}
```

> `generate6DigitsCode` はユーティリティとして別ファイルに切り出してもよい。

---

### 4-2. 認証 & ユーザー作成アクション `verifyUserEmailAndCreateAccount`

> ファイル: `app/actions/user/account.ts`

**役割**

- 入力された認証コードを検証する。
- 成功したら `AuthorizationCode.used = true` にし、`User` を `create` する。

**受け取るデータの例**

```ts
type CreateUserWithCodePayload = {
  email: string;
  code: string;
  password: string;
  lastName: string;
  firstName: string;
  lastKana: string;
  firstKana: string;
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  gender: string;
  phone: string;
};
```

**処理の流れ（擬似コード）**

```ts
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { AdcotResponse } from "../Response";

export async function verifyUserEmailAndCreateAccount(
  payload: CreateUserWithCodePayload,
): Promise<AdcotResponse<never>> {
  const { email, code } = payload;

  // 1. 認証コードの検証
  const record = await prisma.authorizationCode.findFirst({
    where: {
      email,
      code,
      used: false,
      expireAt: {
        gt: new Date(),
      },
    },
  });

  if (!record) {
    return {
      code: 400,
      data: null,
      message: "認証コードが無効か、有効期限が切れています。",
    };
  }

  // 2. コードを使用済みにする
  await prisma.authorizationCode.update({
    where: { id: record.id },
    data: {
      used: true,
    },
  });

  // 3. すでに同じメールアドレスのユーザーが存在しないかチェック
  const existingUser = await prisma.user.findFirst({
    where: { email },
  });
  if (existingUser) {
    return {
      code: 409,
      data: null,
      message: "このメールアドレスは既に登録されています。",
    };
  }

  // 4. User を作成
  const passwordHash = await bcrypt.hash(payload.password, 10);

  const birthday = new Date(
    Number(payload.birthYear),
    Number(payload.birthMonth) - 1,
    Number(payload.birthDay),
  );

  await prisma.user.create({
    data: {
      email,
      password: passwordHash,
      familyName: payload.lastName,
      firstName: payload.firstName,
      familyNameKana: payload.lastKana,
      firstNameKana: payload.firstKana,
      birthday,
      gender: mapUiGenderToEnum(payload.gender), // UIの文字列からPrisma enumへの変換関数
      tel: payload.phone,
      status: "active",
      emailVerifiedAt: new Date(),
    },
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
}
```

---

## 5. 画面遷移フローまとめ

1. **`/account`（アカウント作成画面）**
   - ユーザーがフォームを埋める。
   - 「利用規約に同意して進む」ボタン → `handleConfirmClick` → `/account/confirm?...` に遷移。

2. **`/account/confirm`（確認画面）**
   - 受け取った情報を表示する。
   - 「認証コードを送信」ボタン:
     - `sendUserEmailVerificationCode(email)` を呼ぶ。
     - 成功したら `/account/confirm/authentication?email=...` に遷移。

3. **`/account/confirm/authentication`（認証コード入力画面）**
   - メールに送られた認証コードを入力させる。
   - 「認証コードを再度送信する」:
     - `sendUserEmailVerificationCode(email)` を呼び、成功時にトースト表示。
   - 「次へ」ボタン:
     - `verifyUserEmailAndCreateAccount` を呼び出し、認証 + `User.create`。
     - 成功時に `/login` などへ遷移。

---

## 6. 実装時の注意点

- **パスワードの扱い**
  - URL クエリに載せないこと（既にそうなっている）。
  - 認証画面まで安全に持ち回る方法（`sessionStorage` / `server actions` のフォーム送信など）をチームで統一する。

- **認証コードの桁数と有効期限**
  - 6 桁固定にする場合、`String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")` などで生成するとよい。
  - 有効期限は運用ポリシーに合わせて 5〜30 分程度で調整。

- **再送回数の制限**
  - 短時間で何度も再送されないよう、一定時間あたりの回数制限や reCAPTCHA などを検討する。

- **エラー文言**
  - `AdcotResponse` の `message` をフロント側でモーダル表示する形にすれば、他の API との一貫性が保てる。

この手順書に沿って進めれば、「認証後にだけ `User` を作成する」メール認証フローを実装できる想定です。実装中に仕様を変えたくなった場合は、この MD を更新して常に最新の設計を反映させてください。

