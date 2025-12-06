#!/usr/bin/env node

/**
 * コミットメッセージ自動生成スクリプト（改善版）
 *
 * git diffの内容を詳細に解析して、意味のあるコミットメッセージを生成します。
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
  // ステージングされた変更を取得（ファイル名とステータス）
  const nameStatus = execSync('git diff --cached --name-status', { encoding: 'utf8' });

  if (!nameStatus.trim()) {
    // ステージングされた変更がない場合
    console.log('ステージングされた変更がありません');
    process.exit(0);
  }

  // 実際の変更内容を取得（diff）
  const diffContent = execSync('git diff --cached --unified=3', { encoding: 'utf8' });

  // 変更内容を解析
  const changes = parseChanges(nameStatus, diffContent);

  // コミットメッセージを生成
  const message = generateCommitMessage(changes);

  // コミットメッセージファイルに書き込み
  fs.writeFileSync(commitMsgFile, message + '\n\n' + existingMsg);

  console.log('✓ コミットメッセージを自動生成しました');
  console.log(`  ${message.split('\n')[0]}`);

} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}

/**
 * 変更内容を解析
 */
function parseChanges(nameStatus, diffContent) {
  const lines = nameStatus.trim().split('\n');
  const changes = {
    added: [],
    modified: [],
    deleted: [],
    renamed: [],
    fileTypes: new Set(),
    addedFunctions: [],
    addedFeatures: [],
    modifiedAreas: []
  };

  // ファイルステータスを解析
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

    // ファイルタイプを検出
    detectFileType(file, changes.fileTypes);
  });

  // diff内容から追加された関数や機能を抽出
  analyzeDiffContent(diffContent, changes);

  return changes;
}

/**
 * diff内容を解析して追加された機能を抽出
 */
function analyzeDiffContent(diffContent, changes) {
  const lines = diffContent.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 追加された行のみを対象
    if (!line.startsWith('+')) continue;

    // 関数定義を検出（JavaScript/TypeScript）
    const funcMatch = line.match(/^\+\s*(?:async\s+)?(?:function\s+)?(\w+)\s*\([^)]*\)\s*\{?/);
    if (funcMatch && !line.includes('//')) {
      const funcName = funcMatch[1];
      if (!['if', 'for', 'while', 'switch', 'catch'].includes(funcName)) {
        changes.addedFunctions.push(funcName);
      }
    }

    // アロー関数を検出
    const arrowMatch = line.match(/^\+\s*(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/);
    if (arrowMatch) {
      changes.addedFunctions.push(arrowMatch[1]);
    }

    // 機能的なキーワードを検出
    if (line.includes('追加') || line.includes('add')) {
      changes.addedFeatures.push('追加機能');
    }
    if (line.includes('一覧') || line.includes('list')) {
      changes.addedFeatures.push('一覧表示');
    }
    if (line.includes('完了') || line.includes('complete')) {
      changes.addedFeatures.push('完了機能');
    }
    if (line.includes('保存') || line.includes('save') || line.includes('永続')) {
      changes.addedFeatures.push('データ保存');
    }
    if (line.includes('読み込') || line.includes('load')) {
      changes.addedFeatures.push('データ読込');
    }
  }

  // 重複を削除
  changes.addedFunctions = [...new Set(changes.addedFunctions)];
  changes.addedFeatures = [...new Set(changes.addedFeatures)];
}

/**
 * 変更内容からコミットメッセージを生成（詳細版）
 */
function generateCommitMessage(changes) {
  let prefix = 'chore';
  let subject = '';
  const details = [];

  // ドキュメントの変更
  if (changes.fileTypes.has('docs') && changes.fileTypes.size === 1) {
    prefix = 'docs';
    if (changes.added.length > 0) {
      subject = 'ドキュメントを追加';
      details.push(...changes.added.map(f => `- ${f}を追加`));
    } else {
      subject = 'ドキュメントを更新';
      details.push(...changes.modified.map(f => `- ${f}を更新`));
    }
    return buildMessage(prefix, subject, details, changes);
  }

  // テストの変更
  if (changes.fileTypes.has('test') && changes.fileTypes.size === 1) {
    prefix = 'test';
    subject = 'テストを追加';
    if (changes.addedFunctions.length > 0) {
      details.push(...changes.addedFunctions.map(f => `- ${f}のテストを追加`));
    }
    return buildMessage(prefix, subject, details, changes);
  }

  // 新規ファイル追加のみ（コードファイル）
  if (changes.added.length > 0 && changes.modified.length === 0 && changes.deleted.length === 0) {
    prefix = 'feat';

    if (changes.fileTypes.has('code')) {
      // 追加された機能から推測
      if (changes.addedFeatures.length > 0) {
        subject = `${changes.addedFeatures[0]}を実装`;
        details.push(...changes.addedFeatures.map(f => `- ${f}を追加`));
      } else {
        subject = '新規機能を追加';
      }

      if (changes.addedFunctions.length > 0) {
        details.push('');
        details.push('追加された関数:');
        details.push(...changes.addedFunctions.map(f => `- ${f}()`));
      }
    } else if (changes.fileTypes.has('config')) {
      subject = '設定ファイルを追加';
      details.push(...changes.added.map(f => `- ${f}`));
    } else {
      subject = 'ファイルを追加';
    }

    return buildMessage(prefix, subject, details, changes);
  }

  // ファイル変更（機能追加・修正）
  if (changes.modified.length > 0 || (changes.added.length > 0 && changes.modified.length > 0)) {
    // 追加された関数や機能から判断
    if (changes.addedFunctions.length > 0 || changes.addedFeatures.length > 0) {
      prefix = 'feat';

      if (changes.addedFeatures.length > 0) {
        const features = changes.addedFeatures.slice(0, 2).join('・');
        subject = `${features}を実装`;

        // 機能の詳細を追加
        changes.addedFeatures.forEach(feature => {
          details.push(`- ${feature}を追加`);
        });
      } else if (changes.addedFunctions.length > 0) {
        const funcNames = changes.addedFunctions.slice(0, 2).join(', ');
        subject = `${funcNames}機能を追加`;
      } else {
        subject = '機能を追加';
      }

      // 追加された関数のリスト
      if (changes.addedFunctions.length > 0) {
        if (details.length > 0) details.push('');
        details.push('追加された関数:');
        details.push(...changes.addedFunctions.map(f => `- ${f}()`));
      }
    } else {
      // 機能追加が検出されない場合はリファクタリングまたは修正
      if (changes.fileTypes.has('config')) {
        prefix = 'chore';
        subject = '設定を更新';
        details.push(...changes.modified.map(f => `- ${f}を更新`));
      } else {
        prefix = 'refactor';
        subject = 'コードを改善';
        details.push(...changes.modified.map(f => `- ${f}をリファクタリング`));
      }
    }

    return buildMessage(prefix, subject, details, changes);
  }

  // 削除のみ
  if (changes.deleted.length > 0 && changes.added.length === 0 && changes.modified.length === 0) {
    prefix = 'chore';
    subject = '不要なファイルを削除';
    details.push(...changes.deleted.map(f => `- ${f}を削除`));
    return buildMessage(prefix, subject, details, changes);
  }

  // デフォルト
  return buildMessage(prefix, '変更を適用', details, changes);
}

/**
 * コミットメッセージを構築
 */
function buildMessage(prefix, subject, details, changes) {
  const lines = [`${prefix}: ${subject}`];

  // 空行
  if (details.length > 0 || changes.added.length > 0 || changes.modified.length > 0) {
    lines.push('');
  }

  // 詳細
  if (details.length > 0) {
    lines.push(...details);
  }

  // 変更ファイル一覧
  const allChangedFiles = [
    ...changes.added,
    ...changes.modified,
    ...changes.deleted
  ];

  if (allChangedFiles.length > 0) {
    if (details.length > 0) lines.push('');
    lines.push('変更ファイル:');

    if (changes.added.length > 0) {
      changes.added.forEach(f => lines.push(`- ${f} (新規)`));
    }
    if (changes.modified.length > 0) {
      changes.modified.forEach(f => lines.push(`- ${f} (変更)`));
    }
    if (changes.deleted.length > 0) {
      changes.deleted.forEach(f => lines.push(`- ${f} (削除)`));
    }
  }

  return lines.join('\n');
}

/**
 * ファイルタイプを検出してSetに追加
 */
function detectFileType(file, typesSet) {
  if (file.match(/\.(md|txt|rst)$/i)) {
    typesSet.add('docs');
  } else if (file.match(/\.(json|yml|yaml|toml|ini|env|gitignore)$/i) || file === '.gitignore') {
    typesSet.add('config');
  } else if (file.match(/\.(test|spec)\.(js|ts|jsx|tsx)$/i) || file.includes('__tests__')) {
    typesSet.add('test');
  } else if (file.match(/\.(js|ts|jsx|tsx|py|rb|go|java|c|cpp)$/i)) {
    typesSet.add('code');
  }
}
