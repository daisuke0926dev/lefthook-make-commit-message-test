# Lefthook コミットメッセージ自動生成テスト

Lefthookを使用してコミットメッセージを自動生成するテストプロジェクトです。

## 特徴

- **npm経由でLefthookを管理**: グローバルインストール不要で環境の再現性を確保
- **自動コミットメッセージ生成**: git diffの内容を解析して適切なメッセージを自動生成
- **チーム開発に最適**: `npm install`だけでセットアップ完了

## セットアップ

```bash
# リポジトリをクローン
git clone https://github.com/daisuke0926dev/lefthook-make-commit-message-test.git
cd lefthook-make-commit-message-test

# 依存関係のインストール（Lefthookフックも自動インストール）
npm install
```

## 使い方

### 基本的な使い方

```bash
# ファイルを変更
echo "test" > test.txt

# ステージング
git add test.txt

# コミット（メッセージが自動生成されます）
git commit
```

エディタが開き、自動生成されたコミットメッセージが表示されます。必要に応じて編集して保存してください。

### フックをスキップする場合

```bash
git commit --no-verify
```

## コミットメッセージの生成ルール

変更内容に応じて以下のプレフィックスが自動的に付与されます：

- `feat`: 新規ファイルの追加のみ
- `update`: 既存ファイルの変更
- `remove`: ファイルの削除のみ
- `docs`: ドキュメントファイル（.md, .txt等）の変更
- `test`: テストファイルの変更
- `chore`: その他の変更

## カスタマイズ

コミットメッセージの生成ロジックは `scripts/generate-commit-message.js` で定義されています。
プロジェクトのニーズに合わせて自由にカスタマイズできます。

## ファイル構成

```
lefthook-make-commit-message-test/
├── lefthook.yml              # Lefthook設定
├── scripts/
│   └── generate-commit-message.js  # メッセージ生成スクリプト
├── package.json              # npm設定
└── README.md                 # このファイル
```

## ライセンス

ISC
