This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Issue Tickets
本プロジェクトのテスト指摘はGithubのIssueを利用します 以下にルールを定めます

1 起票先
Bug Tracking用のプロジェクトを作成しているので下記から起票してください https://github.com/orgs/simpleasy-dev/projects/17

2 起票テンプレート
タイトル：
問題内容が理解できるように概要記載してください

本文：
【テスト種別】
対象のテスト仕様書を記載してください
（例：画面設計書、シナリオテスト設計書・・・など）

【テスト環境】
テストを実施したOSとブラウザ情報を記載します
（例：Win11+Chrome）

【再現方法】
指摘事項の再現手順を記載します
エンジニアはこの手順を辿ることことで事象と問題箇所を特定します。
また、積極的にスクショを貼り付けて情報補完してください

【発生事象】
事象につては原則としてタイトルでわかるようにしますが、補足事項があれば記載してください（なければ「タイトルの通り」のみでOK）

【期待値】
再現手順を実行したとき、本来のアルべき挙動や結果について記載してください

ステータス：
Statusは「To Triage」固定で起票

Priorityは下記に応じて選択
・P0：サービス停止やデータ紛失など、即座に対応が必要な最重要課題。
・P1：重大な機能不全だが回避策がある
・P2：機能の一部不具合であり、回避先がある
3 起票例：
image
4 簡易起票：
対応スピードを上げるため、以下の簡易起票も可能とする

タイトル： 問題内容が理解できるように概要記載してください

本文： バグの箇所、あるべき形が明示的かつ簡易に記載

記載例：

タイトル： 運用者のアカウント登録ができない

本文： S009で登録ボタンをクリックしても反応しないので登録完了できるように修正してください
