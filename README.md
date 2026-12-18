> **このリポジトリは不使用です。** 過去のコミット(`.env.production`)に機密情報が残っていたため、元の鍵・シークレットはすべて無効化済みとみなしてください。新規に動かす場合は新しい `SESSION_SECRET` などを発行し直してください。

# NUSC 部活動管理システム

部活動の活動登録・欠席連絡を管理するWebアプリケーションです。

## 技術スタック
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + Lucide React
- Prisma + SQLite

## セットアップ

```bash
cp .env.example .env.local
# .env.local の SESSION_SECRET と INITIAL_PASSWORD を、自分だけの値に書き換える
npm install
npm run db:setup
npm run dev
```

→ http://localhost:3000 を開く

`SESSION_SECRET` はログインのクッキーを署名する長いランダム文字列です。`INITIAL_PASSWORD` は初回シードと生徒追加のときだけ使い、データベースにはハッシュだけを保存します。どちらも git に入れないでください。

## サンプルアカウント

シードが作る名前です。パスワードは環境変数 `INITIAL_PASSWORD` で、ソースには書きません。

| 名前 | 役割 |
|------|------|
| 管理者太郎 | 管理者 |
| 山田花子 | 生徒 |
| 佐藤次郎 | 生徒 |

生徒を追加したときも、同じ初期パスワードのハッシュが保存されます。

## 機能
### 管理者（青テーマ）
- 生徒の一覧・新規登録
- 活動日の登録・削除
- 欠席者の確認

### 生徒（緑テーマ）
- 活動カレンダーの閲覧
- 欠席連絡の送信
- 連絡済み確認

## データについて
データは SQLite（`prisma/dev.db`）に保存します。このファイルは git に含めません。
