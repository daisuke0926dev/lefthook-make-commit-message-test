#!/usr/bin/env node

/**
 * Todo CLIアプリケーション
 * シンプルなコマンドラインタスク管理ツール
 */

const storage = require('./storage');

// コマンドライン引数を取得
const args = process.argv.slice(2);
const command = args[0];

// タスク管理（メモリ上）
let todos = [];
let nextId = 1;

/**
 * 新しいタスクを追加
 * @param {string} task - タスクの内容
 */
function addTask(task) {
  if (!task) {
    console.error('エラー: タスクの内容を指定してください');
    console.log('使用例: npm run todo add "買い物に行く"');
    return;
  }

  const newTodo = {
    id: nextId++,
    task: task,
    completed: false,
    createdAt: new Date().toISOString()
  };

  todos.push(newTodo);
  console.log(`✓ タスクを追加しました (ID: ${newTodo.id})`);
  console.log(`  ${newTodo.task}`);
}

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
      const taskText = args.slice(1).join(' ');
      addTask(taskText);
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
