# Lefthook コミットメッセージ自動生成テスト

Lefthookを使用してコミットメッセージを自動生成するテストプロジェクトです。

実装例として、シンプルなTodo CLIアプリケーションを含んでいます。

## 特徴

- **npm経由でLefthookを管理**: グローバルインストール不要で環境の再現性を確保
- **詳細なコミットメッセージ自動生成**: git diffの内容を解析して、変更内容・追加関数・変更ファイルを含む詳細なメッセージを生成
- **チーム開発に最適**: `npm install`だけでセットアップ完了
- **実用的なTodo CLI**: データ永続化機能を持つタスク管理ツールを実装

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

### Todo CLIの使い方

```bash
# タスクを追加
npm run todo add "買い物に行く"

# タスク一覧を表示
npm run todo list

# タスクを完了/未完了に切り替え
npm run todo complete 1

# ヘルプを表示
npm run todo help
```

詳しい使い方は [docs/USAGE.md](docs/USAGE.md) を参照してください。

### フックをスキップする場合

```bash
git commit --no-verify
```

## コミットメッセージの生成ルール

git diffを解析して、以下の情報を含む詳細なコミットメッセージを自動生成します：

- **サマリー行**: 変更内容の要約（プレフィックス + 件名）
- **機能の詳細**: 追加された機能のリスト
- **追加された関数**: 新しく追加された関数名
- **変更ファイル**: 変更されたファイルと変更種別（新規/変更/削除）

### プレフィックスの種類

- `feat`: 新機能の追加
- `docs`: ドキュメントの変更
- `test`: テストの追加・変更
- `refactor`: リファクタリング
- `chore`: 設定ファイルの変更、その他

## カスタマイズ

コミットメッセージの生成ロジックは `scripts/generate-commit-message.js` で定義されています。
プロジェクトのニーズに合わせて自由にカスタマイズできます。

## ファイル構成

```
lefthook-make-commit-message-test/
├── lefthook.yml              # Lefthook設定
├── scripts/
│   └── generate-commit-message.js  # メッセージ生成スクリプト
├── src/
│   ├── todo.js               # Todo CLIメインプログラム
│   └── storage.js            # データ永続化
├── data/
│   └── todos.json            # Todoデータ（自動生成）
├── docs/
│   ├── IMPLEMENTATION_PLAN.md # 実装計画
│   └── USAGE.md              # Todo CLIの使い方
├── package.json              # npm設定
├── CLAUDE.md                 # Claude Code向けドキュメント
└── README.md                 # このファイル
```

## ライセンス

ISC
