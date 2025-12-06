# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

このリポジトリは、Lefthookを使用してコミットメッセージを自動生成するテストプロジェクトです。

## 開発コマンド

### 初回セットアップ
```bash
# 依存関係のインストール（Lefthookを含む）
npm install

# prepareスクリプトが自動的に lefthook install を実行します
# 手動でインストールする場合：
# npx lefthook install
```

### Git操作
```bash
# コミット作成（prepare-commit-msgフックでメッセージが自動生成されます）
git add .
git commit
# エディタが開き、自動生成されたメッセージが表示されます

# フックをスキップしてコミット（テスト時のみ）
git commit --no-verify

# Lefthookの動作確認
npx lefthook run prepare-commit-msg .git/COMMIT_EDITMSG
```

## アーキテクチャ

### プロジェクト構成
```
lefthook-make-commit-message-test/
├── lefthook.yml              # Lefthook設定ファイル
├── scripts/
│   └── generate-commit-message.js  # コミットメッセージ生成スクリプト
├── package.json              # npm設定（prepareスクリプトでlefthook install）
└── node_modules/
    └── lefthook/             # npm経由でインストール
```

### Lefthook設定（lefthook.yml）
- **prepare-commit-msg**: コミット前にメッセージを自動生成
  - `scripts/generate-commit-message.js`を実行
  - git diffの内容を解析してメッセージを生成

### コミットメッセージ生成ロジック（scripts/generate-commit-message.js）
1. ステージングされた変更を`git diff --cached --name-status`で取得
2. 変更されたファイルを分類（追加/変更/削除/リネーム）
3. ファイルタイプを検出（docs/config/test/code）
4. プレフィックスと件名を決定：
   - `feat`: 新規追加のみの場合
   - `update`: ファイル変更がある場合
   - `remove`: 削除のみの場合
   - `docs`: ドキュメントファイルの場合
   - `test`: テストファイルの場合
   - `chore`: その他
5. 生成されたメッセージをコミットメッセージファイルに書き込み

## 開発時の注意点

### チーム開発での環境再現性
- Lefthookはnpm経由で管理されているため、`npm install`だけで環境構築が完了
- バージョンは`package.json`で固定されているため、チームメンバー間で統一される
- グローバルインストールは不要

### コミットメッセージのカスタマイズ
- 自動生成されたメッセージは編集可能（エディタで変更できます）
- 既にメッセージを入力している場合、自動生成はスキップされます
- `scripts/generate-commit-message.js`を編集して生成ロジックをカスタマイズ可能

### フックのテスト
```bash
# 個別フックのテスト
npx lefthook run prepare-commit-msg .git/COMMIT_EDITMSG

# フックをスキップ
git commit --no-verify
```
