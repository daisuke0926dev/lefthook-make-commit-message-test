#!/usr/bin/env node

/**
 * Todo CLIアプリケーション
 * シンプルなコマンドラインタスク管理ツール
 */

const storage = require('./storage');

// コマンドライン引数を取得
const args = process.argv.slice(2);
const command = args[0];

// データを読み込む
const data = storage.load();
let todos = data.todos;
let nextId = data.nextId;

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
  storage.save(todos, nextId);
  console.log(`✓ タスクを追加しました (ID: ${newTodo.id})`);
  console.log(`  ${newTodo.task}`);
}

/**
 * タスク一覧を表示
 */
function listTasks() {
  if (todos.length === 0) {
    console.log('タスクはありません');
    return;
  }

  console.log('\nタスク一覧:');
  console.log('─────────────────────────────');
  todos.forEach(todo => {
    const status = todo.completed ? '✓' : ' ';
    const taskDisplay = todo.completed
      ? `\x1b[2m${todo.task}\x1b[0m`  // グレーアウト
      : todo.task;
    console.log(`[${status}] ${todo.id}. ${taskDisplay}`);
  });
  console.log('─────────────────────────────');
  console.log(`合計: ${todos.length}件 (完了: ${todos.filter(t => t.completed).length}件)`);
}

/**
 * タスクを完了/未完了に切り替え
 * @param {number} id - タスクID
 */
function completeTask(id) {
  const taskId = parseInt(id);
  if (isNaN(taskId)) {
    console.error('エラー: 有効なタスクIDを指定してください');
    return;
  }

  const todo = todos.find(t => t.id === taskId);
  if (!todo) {
    console.error(`エラー: ID ${taskId} のタスクが見つかりません`);
    return;
  }

  todo.completed = !todo.completed;
  storage.save(todos, nextId);
  const status = todo.completed ? '完了' : '未完了';
  console.log(`✓ タスクを${status}にしました (ID: ${taskId})`);
  console.log(`  ${todo.task}`);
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
      listTasks();
      break;
    case 'complete':
      const taskId = args[1];
      completeTask(taskId);
      break;
    default:
      console.error(`エラー: 不明なコマンド "${command}"`);
      showHelp();
      process.exit(1);
  }
}

// 実行
main();
