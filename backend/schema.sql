-- ============================================================
-- 文件：backend/schema.sql
-- 姓名：张钧健
-- 学号：24001010331
-- 时间：2026-12-11
-- 说明：童游山海 SQLite 建表脚本（路径 A）。按本文件顺序执行即可重建数据库。
-- ============================================================

PRAGMA foreign_keys = ON;

-- 1. 用户
CREATE TABLE IF NOT EXISTS zhang_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status INTEGER NOT NULL DEFAULT 1,
  avatar TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

-- 2. 分类（对应前台七条探索路线）
CREATE TABLE IF NOT EXISTS zhang_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'book',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 3. 内容（故事 / 课程，列表页与详情页的主数据）
CREATE TABLE IF NOT EXISTS zhang_contents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  classic TEXT NOT NULL DEFAULT '',
  pinyin TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  age_range TEXT NOT NULL DEFAULT '',
  theme TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '',
  meta_json TEXT NOT NULL DEFAULT '{}',
  source_title TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  views INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  status INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES zhang_categories(id)
);

-- 4. 评论
CREATE TABLE IF NOT EXISTS zhang_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content_id INTEGER NOT NULL,
  user_id INTEGER,
  username TEXT NOT NULL,
  body TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  status INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  FOREIGN KEY (content_id) REFERENCES zhang_contents(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE SET NULL
);

-- 5. 收藏
CREATE TABLE IF NOT EXISTS zhang_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  content_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, content_id),
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE CASCADE,
  FOREIGN KEY (content_id) REFERENCES zhang_contents(id) ON DELETE CASCADE
);

-- 6. 发现笔记（文字 / 录音）
CREATE TABLE IF NOT EXISTS zhang_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  content_id INTEGER,
  text TEXT NOT NULL DEFAULT '',
  audio_path TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE CASCADE,
  FOREIGN KEY (content_id) REFERENCES zhang_contents(id) ON DELETE SET NULL
);

-- 7. 儿童作品（手绘 / AI 创作）
CREATE TABLE IF NOT EXISTS zhang_artworks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  prompt TEXT NOT NULL DEFAULT '',
  image_path TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'handdraw' CHECK (kind IN ('handdraw', 'aigc')),
  likes INTEGER NOT NULL DEFAULT 0,
  status INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE CASCADE
);

-- 8. 学习记录（页面浏览 / 停留时长）
CREATE TABLE IF NOT EXISTS zhang_learning (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  page TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  content_id INTEGER,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE SET NULL,
  FOREIGN KEY (content_id) REFERENCES zhang_contents(id) ON DELETE SET NULL
);

-- 9. 阅读之书：卷
CREATE TABLE IF NOT EXISTS zhang_reading_volumes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  subtitle_en TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 10. 阅读之书：页
CREATE TABLE IF NOT EXISTS zhang_reading_pages (
  id TEXT PRIMARY KEY,
  volume_id TEXT NOT NULL,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  unit_id TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'reading',
  part TEXT NOT NULL DEFAULT '',
  content_json TEXT NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (volume_id) REFERENCES zhang_reading_volumes(id) ON DELETE CASCADE
);

-- 11. 登录令牌
CREATE TABLE IF NOT EXISTS zhang_tokens (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE CASCADE
);

-- 12. 图形验证码（一次性、5 分钟有效）
CREATE TABLE IF NOT EXISTS zhang_captchas (
  id TEXT PRIMARY KEY,
  answer TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_zhang_contents_category ON zhang_contents (category_id);
CREATE INDEX IF NOT EXISTS idx_zhang_contents_status ON zhang_contents (status);
CREATE INDEX IF NOT EXISTS idx_zhang_comments_content ON zhang_comments (content_id);
CREATE INDEX IF NOT EXISTS idx_zhang_favorites_user ON zhang_favorites (user_id);
CREATE INDEX IF NOT EXISTS idx_zhang_notes_user ON zhang_notes (user_id);
CREATE INDEX IF NOT EXISTS idx_zhang_artworks_user ON zhang_artworks (user_id);
CREATE INDEX IF NOT EXISTS idx_zhang_learning_created ON zhang_learning (created_at);
CREATE INDEX IF NOT EXISTS idx_zhang_reading_pages_volume ON zhang_reading_pages (volume_id);
CREATE INDEX IF NOT EXISTS idx_zhang_tokens_user ON zhang_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_zhang_captchas_expires ON zhang_captchas (expires_at);
