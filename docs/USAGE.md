# Todo CLI 使い方

Todo CLIアプリケーションの使用方法を説明します。

## 基本的な使い方

### タスクを追加

```bash
npm run todo add "タスクの内容"
```

例:
```bash
npm run todo add "買い物に行く"
npm run todo add "レポートを書く"
```

### タスク一覧を表示

```bash
npm run todo list
```

出力例:
```
タスク一覧:
─────────────────────────────
[✓] 1. 買い物に行く (完了)
[ ] 2. レポートを書く
─────────────────────────────
合計: 2件 (完了: 1件)
```

### タスクを完了/未完了に切り替え

```bash
npm run todo complete <タスクID>
```

例:
```bash
# タスクID 1を完了にする
npm run todo complete 1

# 再度実行すると未完了に戻る
npm run todo complete 1
```

### ヘルプを表示

```bash
npm run todo help
```

または引数なしで実行:
```bash
npm run todo
```

## データの保存

タスクは自動的に `data/todos.json` に保存されます。
アプリケーションを再起動してもデータは保持されます。

## ファイル構成

```
lefthook-make-commit-message-test/
├── src/
│   ├── todo.js       # メインプログラム
│   └── storage.js    # データ永続化
├── data/
│   └── todos.json    # タスクデータ（自動生成）
└── docs/
    └── USAGE.md      # このファイル
```

## トラブルシューティング

### データが保存されない

`data/` ディレクトリの書き込み権限を確認してください。

### タスクが表示されない

`data/todos.json` ファイルが存在し、正しいJSON形式になっているか確認してください。
