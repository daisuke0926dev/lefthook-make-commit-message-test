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
 * @returns {Object} { todos: タスクの配列, nextId: 次のID }
 */
function load() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return { todos: [], nextId: 1 };
    }

    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('データの読み込みに失敗しました:', error.message);
    return { todos: [], nextId: 1 };
  }
}

/**
 * データを保存する
 * @param {Array} todos - 保存するタスクの配列
 * @param {number} nextId - 次のID
 */
function save(todos, nextId) {
  try {
    // データディレクトリが存在しない場合は作成
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    const data = {
      todos,
      nextId
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('データの保存に失敗しました:', error.message);
  }
}

module.exports = {
  load,
  save
};
