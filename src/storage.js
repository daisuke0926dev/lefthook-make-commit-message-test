/**
 * データ永続化モジュール
 * Todoデータの読み書きを管理
 */

const fs = require('fs');
const path = require('path');

// データファイルのパス
const DATA_DIR = path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'todos.json');

/**
 * データを読み込む
 * @returns {Array} タスクの配列
 */
function load() {
  // 未実装：現在は空配列を返す
  return [];
}

/**
 * データを保存する
 * @param {Array} todos - 保存するタスクの配列
 */
function save(todos) {
  // 未実装：何もしない
  console.log('save機能は未実装です');
}

module.exports = {
  load,
  save
};
