#!/usr/bin/env node

/**
 * コミットメッセージ自動生成スクリプト
 *
 * git diffの内容を解析して、適切なコミットメッセージを生成します。
 */

const { execSync } = require('child_process');
const fs = require('fs');

// コミットメッセージファイルのパス（引数から取得）
const commitMsgFile = process.argv[2];

if (!commitMsgFile) {
  console.error('Error: コミットメッセージファイルのパスが指定されていません');
  process.exit(1);
}

// 既存のコミットメッセージを読み込み（ユーザーが既に入力している場合はスキップ）
const existingMsg = fs.readFileSync(commitMsgFile, 'utf8').trim();
if (existingMsg && !existingMsg.startsWith('#')) {
  // ユーザーが既にメッセージを入力している場合は何もしない
  process.exit(0);
}

try {
  // ステージングされた変更を取得
  const diff = execSync('git diff --cached --name-status', { encoding: 'utf8' });

  if (!diff.trim()) {
    // ステージングされた変更がない場合
    console.log('ステージングされた変更がありません');
    process.exit(0);
  }

  // 変更内容を解析
  const changes = parseDiff(diff);

  // コミットメッセージを生成
  const message = generateCommitMessage(changes);

  // コミットメッセージファイルに書き込み
  fs.writeFileSync(commitMsgFile, message + '\n\n' + existingMsg);

  console.log('✓ コミットメッセージを自動生成しました');

} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}

/**
 * git diffの出力を解析
 */
function parseDiff(diff) {
  const lines = diff.trim().split('\n');
  const changes = {
    added: [],
    modified: [],
    deleted: [],
    renamed: []
  };

  lines.forEach(line => {
    const [status, ...files] = line.split('\t');
    const file = files[0];

    switch (status[0]) {
      case 'A':
        changes.added.push(file);
        break;
      case 'M':
        changes.modified.push(file);
        break;
      case 'D':
        changes.deleted.push(file);
        break;
      case 'R':
        changes.renamed.push(file);
        break;
    }
  });

  return changes;
}

/**
 * 変更内容からコミットメッセージを生成
 */
function generateCommitMessage(changes) {
  const parts = [];

  // ファイルタイプを判定
  const allFiles = [
    ...changes.added,
    ...changes.modified,
    ...changes.deleted
  ];

  const fileTypes = detectFileTypes(allFiles);

  // プレフィックスを決定
  let prefix = 'chore';
  if (changes.added.length > 0 && changes.modified.length === 0) {
    prefix = 'feat';
  } else if (changes.modified.length > 0) {
    prefix = 'update';
  } else if (changes.deleted.length > 0 && changes.added.length === 0) {
    prefix = 'remove';
  }

  // メッセージ本文を生成
  let subject = '';

  if (fileTypes.has('config')) {
    subject = '設定ファイルを更新';
  } else if (fileTypes.has('docs')) {
    prefix = 'docs';
    subject = 'ドキュメントを更新';
  } else if (fileTypes.has('test')) {
    prefix = 'test';
    subject = 'テストを追加';
  } else {
    // デフォルトのメッセージ
    const totalChanges = changes.added.length + changes.modified.length + changes.deleted.length;
    subject = `${totalChanges}個のファイルを変更`;
  }

  return `${prefix}: ${subject}`;
}

/**
 * ファイルタイプを検出
 */
function detectFileTypes(files) {
  const types = new Set();

  files.forEach(file => {
    if (file.match(/\.(md|txt|rst)$/i)) {
      types.add('docs');
    } else if (file.match(/\.(json|yml|yaml|toml|ini|env)$/i)) {
      types.add('config');
    } else if (file.match(/\.(test|spec)\.(js|ts|jsx|tsx)$/i) || file.includes('__tests__')) {
      types.add('test');
    } else if (file.match(/\.(js|ts|jsx|tsx|py|rb|go|java|c|cpp)$/i)) {
      types.add('code');
    }
  });

  return types;
}
