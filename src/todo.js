#!/usr/bin/env node

/**
 * Todo CLIアプリケーション
 * シンプルなコマンドラインタスク管理ツール
 */

const storage = require('./storage');

// コマンドライン引数を取得
const args = process.argv.slice(2);
const command = args[0];

/**
 * ヘルプメッセージを表示
 */
function showHelp() {
  console.log(`
Todo CLI - シンプルなタスク管理ツール

使い方:
  npm run todo <command> [options]

コマンド:
  add <task>       新しいタスクを追加
  list             タスク一覧を表示
  complete <id>    タスクを完了/未完了に切り替え
  help             このヘルプを表示

例:
  npm run todo add "買い物に行く"
  npm run todo list
  npm run todo complete 1
  `);
}

/**
 * メイン処理
 */
function main() {
  if (!command || command === 'help') {
    showHelp();
    return;
  }

  switch (command) {
    case 'add':
      console.log('addコマンドは未実装です');
      break;
    case 'list':
      console.log('listコマンドは未実装です');
      break;
    case 'complete':
      console.log('completeコマンドは未実装です');
      break;
    default:
      console.error(`エラー: 不明なコマンド "${command}"`);
      showHelp();
      process.exit(1);
  }
}

// 実行
main();
