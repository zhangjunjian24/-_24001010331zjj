-- ============================================================
-- 文件：24001010331-张钧健.sql
-- 姓名：张钧健　学号：24001010331　时间：2026-12-13
-- 说明：童游山海 SQLite 数据库导出文件，可按顺序导入重建。
-- 演示账号：admin / admin123（管理员），demo / demo123（读者）
-- 数据库文件：backend/data/zhangjunjian.db
-- ============================================================

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

DROP TABLE IF EXISTS zhang_users;
CREATE TABLE zhang_users (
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

DROP TABLE IF EXISTS zhang_categories;
CREATE TABLE zhang_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'book',
  sort_order INTEGER NOT NULL DEFAULT 0
);

DROP TABLE IF EXISTS zhang_contents;
CREATE TABLE zhang_contents (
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

DROP TABLE IF EXISTS zhang_comments;
CREATE TABLE zhang_comments (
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

DROP TABLE IF EXISTS zhang_favorites;
CREATE TABLE zhang_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  content_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, content_id),
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE CASCADE,
  FOREIGN KEY (content_id) REFERENCES zhang_contents(id) ON DELETE CASCADE
);

DROP TABLE IF EXISTS zhang_notes;
CREATE TABLE zhang_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  content_id INTEGER,
  text TEXT NOT NULL DEFAULT '',
  audio_path TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE CASCADE,
  FOREIGN KEY (content_id) REFERENCES zhang_contents(id) ON DELETE SET NULL
);

DROP TABLE IF EXISTS zhang_artworks;
CREATE TABLE zhang_artworks (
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

DROP TABLE IF EXISTS zhang_learning;
CREATE TABLE zhang_learning (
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

DROP TABLE IF EXISTS zhang_reading_volumes;
CREATE TABLE zhang_reading_volumes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  subtitle_en TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

DROP TABLE IF EXISTS zhang_reading_pages;
CREATE TABLE zhang_reading_pages (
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

DROP TABLE IF EXISTS zhang_tokens;
CREATE TABLE zhang_tokens (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhang_users(id) ON DELETE CASCADE
);

DROP TABLE IF EXISTS zhang_captchas;
CREATE TABLE zhang_captchas (
  id TEXT PRIMARY KEY,
  answer TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

-- zhang_users：5 条测试数据
INSERT INTO zhang_users (id, username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (1, 'admin', 'scrypt$70efb50e4d4c83168496ddf0c8551e5d$9a5bab71c176677847b4f745fe6cf3be851dc3982b60d2704d7aa0acfce76ec5878e6004395592c08530779d71f0769696d64e91de3f23c436bc49d134ba52f0', '山长', 'admin@example.com', 'admin', 1, '', '2026-12-13T00:00:00.000Z');
INSERT INTO zhang_users (id, username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (2, 'demo', 'scrypt$b2c3b9b110722ea2c69c97d6edf51d43$dd12300ea8fab2ae5c4506d6e96225c5e317b54d12f18ff83b94d7a4fa5f844d6383727d7d45a64fca4a672b842317d7d290d6219e7d48a265aa1f07d224bb9c', '小读者', 'demo@example.com', 'user', 1, '', '2026-12-10T00:00:00.000Z');
INSERT INTO zhang_users (id, username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (3, 'xiaohe', 'scrypt$cf53ee74244ac4054fce6d4905ea96ad$ebc0a1741178c1c2e5ce1c77e0945269ad75fac825449e010fa5e27d24e45ea9c275107686b9bb493b276bc46a6ad33f7511c18135ea33830647b49abdf8bd6f', '小禾', '', 'user', 1, '', '2026-12-08T00:00:00.000Z');
INSERT INTO zhang_users (id, username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (4, 'linlaoshi', 'scrypt$1b988f73ce5e5256ebfbf0e1f3fa8d2a$9051be565d0a76ce91ea9a126bf1798a3534fcee371d5e7e6b7162a0cf00dcb41958a8b2c3d7e1488768e733a8b37581c2ecce14b12b634052ddfa012a7594db', '林老师', '', 'user', 1, '', '2026-12-01T00:00:00.000Z');
INSERT INTO zhang_users (id, username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (5, 'zhangtongxue', 'scrypt$cf7a3a905cc153043678a123f9d06d46$f7db9435ad6a31a16bb1ac3532c2e5eab1d6ffcb28688380a4a366e3d49f49e41fd1c330b99a247a5a5ec3f2fe0b9d2d1c09da88ae3766c086d2896f74c1a57f', '张同学', '', 'user', 1, '', '2026-11-25T00:00:00.000Z');

-- zhang_categories：3 条测试数据
INSERT INTO zhang_categories (id, name, slug, description, icon, sort_order) VALUES (1, '山海探险', 'shanhaijing', '走进中国古籍里的想象世界，观察山林，创作你的山海伙伴。', 'paw', 1);
INSERT INTO zhang_categories (id, name, slug, description, icon, sort_order) VALUES (2, '友爱故事', 'lunyu', '用《论语》里的智慧，想一想怎样尊重朋友、学习与守约。', 'heart', 2);
INSERT INTO zhang_categories (id, name, slug, description, icon, sort_order) VALUES (3, '寓言故事屋', 'fables', '读三个中国寓言，预测结果，把故事里的智慧用到新问题中。', 'book', 3);

-- zhang_contents：10 条测试数据
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (1, 2, 'friend-boundaries', '小船可以借我吗？', 'May I borrow the boat?', '小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。', '小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。', '古句可以启发体谅他人的思考。这是现代借物情境的延伸，不是原文中的故事。拒绝借出自己的物品可以被尊重；失望也可以好好表达。', '己所不欲，勿施于人。', 'shù', '/images/round2/friendship-garden-ai-v1.webp', '7–12 岁', '友爱故事', '品德修养,语言表达,社交礼仪', '{"keyword":{"text":"恕","pinyin":"shù","meaning":{"zh":"试着从对方的处境想一想。","en":"Try to consider the other person’s situation."}},"question":{"zh":"你怎样既说出自己的想法，又尊重朋友？","en":"How can you express yourself and respect your friend?"},"options":[{"text":{"zh":"表达感受，也接受朋友的选择","en":"Express my feelings and accept my friend’s choice"},"feedback":{"zh":"可以有多种合理回应，不必说同一句话。","en":"There are many thoughtful replies. You do not need the same words."},"helpful":true}],"tasks":[{"zh":"听两位角色的想法，试试不同回应。","en":"Hear both characters and try different replies."}],"reflection":{"zh":"你会怎样说？为什么？","en":"What would you say, and why?"},"source":{"title":{"zh":"《论语·颜渊》12.2","en":"Analects · Yan Yuan 12.2"},"url":"https://ctext.org/analects/yan-yuan/zh","note":{"zh":"原句节选。借船故事、人物对话与儿童解释均为现代创编，英文为儿童意译。","en":"An excerpt. The boat story, dialogue, and explanations are modern creations. English is a child-friendly paraphrase."}},"adaptation":true}', '《论语·颜渊》12.2', 'https://ctext.org/analects/yan-yuan/zh', 120, 8, 1, '2026-12-13T01:00:00.000Z', '2026-12-13T01:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (2, 1, 'fox-observe', '九尾狐 · 山林观察员', 'Nine-tailed fox · A forest observer', '《山海经》写到青丘山有一种长着九条尾巴的狐。它是古人的神话想象。今天，你将跟着画卷里的线索，观察山林，认识这个神话形象。', '《山海经》写到青丘山有一种长着九条尾巴的狐。它是古人的神话想象。今天，你将跟着画卷里的线索，观察山林，认识这个神话形象。', '神话让我们看见古人怎样想象未知的世界；它不是现实动物的图鉴。这里的九尾狐是团队创编的观察伙伴。观察真实动物时，保持距离、安静看、不捕捉，也不随意喂食。', '有兽焉，其状如狐而九尾。', 'shān', '/images/3.webp', '6–10 岁', '山海探险', '观察力,自然科普,想象力', '{"keyword":{"text":"山","pinyin":"shān","meaning":{"zh":"山，mountain","en":"山 means mountain"}},"question":{"zh":"看见一只不认识的小动物，你会怎样观察？","en":"How would you observe an unfamiliar small animal?"},"options":[{"text":{"zh":"站远一点，安静地看","en":"Watch quietly from a distance"},"feedback":{"zh":"你给它留下了空间，也能观察它自然的行为。","en":"You give it space and can notice its natural behavior."},"helpful":true},{"text":{"zh":"把它抓起来看清楚","en":"Catch it for a closer look"},"feedback":{"zh":"它可能害怕或受伤。试试保持距离，用眼睛观察。","en":"It may be frightened or hurt. Try watching from a distance instead."},"helpful":false}],"tasks":[{"zh":"从窗边或户外观察一种植物，画出一个发现。","en":"Observe a plant outside or through a window and draw one detail."},{"zh":"用已有图片观察一种动物，描述它的外形。","en":"Look at an animal picture and describe a feature."}],"reflection":{"zh":"你发现了什么？它和神话里的形象有什么不同？","en":"What did you notice? How does it differ from a mythical creature?"},"source":{"title":{"zh":"《山海经·南山经》","en":"Shan Hai Jing · Southern Mountains"},"url":"https://ctext.org/shan-hai-jing/nan-shan-jing/zh","note":{"zh":"神话记载；儿童解释由团队改写。","en":"Mythological text; child-friendly explanation adapted by the team."}},"adaptation":false}', '《山海经·南山经》', 'https://ctext.org/shan-hai-jing/nan-shan-jing/zh', 157, 21, 1, '2026-12-12T02:00:00.000Z', '2026-12-12T02:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (3, 1, 'bifang-forest', '毕方 · 山林守护者', 'Bifang · A forest guardian', '古籍里的毕方是一种像鹤、只有一只脚的神话鸟。本平台把它创编为山林守护者：它想请你帮忙，让山里的树木和动物安心生活。', '古籍里的毕方是一种像鹤、只有一只脚的神话鸟。本平台把它创编为山林守护者：它想请你帮忙，让山里的树木和动物安心生活。', '古籍还把毕方与火的征兆联系起来。守护森林是本平台的现代创编。今天的森林保护知识需要依据现代科学和当地规定：不玩火、不丢垃圾；发现危险先远离并告诉可信赖的大人。', '其状如鹤，一足，赤文青质而白喙，名曰毕方。', 'lín', '/images/4.webp', '6–10 岁', '山海探险', '观察力,自然科普,想象力', '{"keyword":{"text":"林","pinyin":"lín","meaning":{"zh":"两棵树组成「林」，表示树林。","en":"Two tree shapes form 林, meaning a grove."}},"question":{"zh":"故事里，朋友想用火点亮枯叶。你会怎么做？","en":"In the story, a friend wants to light dry leaves. What would you do?"},"options":[{"text":{"zh":"阻止玩火，远离危险并告诉大人","en":"Avoid the fire, move away, and tell an adult"},"feedback":{"zh":"你先保护了自己，也帮助保护山林。","en":"You protect yourself and help care for the forest."},"helpful":true},{"text":{"zh":"自己试着把火点起来","en":"Try lighting the fire yourself"},"feedback":{"zh":"枯叶容易起火。请离开危险，让可信赖的大人帮助。","en":"Dry leaves can catch fire easily. Move away and get help from a trusted adult."},"helpful":false}],"tasks":[{"zh":"画一张「爱护山林」提醒卡。","en":"Draw a reminder card about caring for forests."},{"zh":"和家人讨论一项保护身边自然的行动。","en":"Discuss one way to care for nearby nature with someone who cares for you."}],"reflection":{"zh":"你会怎样守护自己和身边的自然？","en":"How will you care for yourself and the natural world around you?"},"source":{"title":{"zh":"《山海经·西山经》","en":"Shan Hai Jing · Western Mountains"},"url":"https://ctext.org/shan-hai-jing/xi-shan-jing/zh","note":{"zh":"神话记载；互动情境为现代创编。","en":"Mythological text; interactive situations are modern adaptations."}},"adaptation":true}', '《山海经·西山经》', 'https://ctext.org/shan-hai-jing/xi-shan-jing/zh', 194, 34, 1, '2026-12-11T03:00:00.000Z', '2026-12-11T03:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (4, 1, 'mountain-create', '山川珍宝 · 我的山海伙伴', 'Mountain treasures · My Shanhai friend', '《山海经》记录了许多山川，也描写珍贵的玉石。我们把山形、水波和叶子变成创作灵感，邀请你设计一位属于自己的山海伙伴。', '《山海经》记录了许多山川，也描写珍贵的玉石。我们把山形、水波和叶子变成创作灵感，邀请你设计一位属于自己的山海伙伴。', '古籍里的玉石描写不是现实采集指南。我们的「珍宝」活动关注珍惜水、树木和其他资源。你可以选择一种自然形状，把它画成纹样，并说明它对你的伙伴有什么意义。', '', 'shuǐ', '/images/23.webp', '6–10 岁', '山海探险', '观察力,自然科普,想象力', '{"keyword":{"text":"水","pinyin":"shuǐ","meaning":{"zh":"水，water","en":"水 means water"}},"question":{"zh":"想用水波作为伙伴纹样，哪种做法能表达你的想法？","en":"How can a water-ripple pattern express your idea?"},"options":[{"text":{"zh":"画出波纹，并说明它提醒我珍惜水","en":"Draw ripples and explain that they remind me to save water"},"feedback":{"zh":"你的设计把自然形状和自己的想法连在一起了。","en":"Your design connects a natural shape with your own idea."},"helpful":true},{"text":{"zh":"只复制图片，不想它的意思","en":"Copy a picture without explaining my idea"},"feedback":{"zh":"可以再想一想：这个图案为什么适合你的伙伴？","en":"Think a little further: why does this pattern suit your friend?"},"helpful":false}],"tasks":[{"zh":"画出一种山、水或叶子的纹样。","en":"Draw a pattern inspired by mountains, water, or leaves."},{"zh":"去奇幻画坊，把一个文化灵感变成伙伴。","en":"Visit the art studio and turn a cultural idea into a friend."}],"reflection":{"zh":"你选了什么形状？它有什么意义？","en":"Which shape did you choose, and what does it mean?"},"source":{"title":{"zh":"《山海经》中的山川描写","en":"Mountains and rivers in the Shan Hai Jing"},"url":"https://ctext.org/shan-hai-jing/zh","note":{"zh":"山水纹样与守护伙伴任务为现代创作。","en":"The patterns and guardian activity are modern creative interpretations."}},"adaptation":true}', '《山海经》中的山川描写', 'https://ctext.org/shan-hai-jing/zh', 231, 47, 1, '2026-12-10T04:00:00.000Z', '2026-12-10T04:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (5, 2, 'welcome-friend', '新朋友来了 · 友善欢迎', 'A new friend · A kind welcome', '班里来了新朋友，他还不熟悉大家说的语言。你想邀请他加入游戏。一个微笑、一张图片或耐心等待，都能帮助你们认识彼此。', '班里来了新朋友，他还不熟悉大家说的语言。你想邀请他加入游戏。一个微笑、一张图片或耐心等待，都能帮助你们认识彼此。', '经典原句提供思考的起点，现代校园故事由团队创编。表达礼貌的动作可能不同，关心、尊重和认真沟通可以用适合彼此的方式实践。', '有朋自远方来，不亦乐乎？', 'yǒu', '/images/round5/voices-perspectives-ai-v1.webp', '7–12 岁', '友爱故事', '品德修养,语言表达,社交礼仪', '{"keyword":{"text":"友","pinyin":"yǒu","meaning":{"zh":"友，friend","en":"友 means friend."}},"question":{"zh":"怎样帮助新朋友加入？","en":"How can you help the new friend join in?"},"options":[{"text":{"zh":"用图片示意规则，耐心邀请","en":"Use pictures to show the rules and invite patiently"},"feedback":{"zh":"你为不同语言的朋友搭了一座小桥。","en":"You have built a small bridge between languages."},"helpful":true},{"text":{"zh":"只让听得懂的人参加","en":"Only include people who already understand"},"feedback":{"zh":"想想朋友会有什么感受，再试一种回应。","en":"Think about your friend’s feelings and try another response."},"helpful":false}],"tasks":[{"zh":"写一句可以对故事人物说的话。","en":"Write something you could say to the character."},{"zh":"画出一种关心朋友的做法。","en":"Draw a way to care for a friend."}],"reflection":{"zh":"换一个生活场景，你会怎样用到这个想法？","en":"How could you use this idea in another everyday situation?"},"source":{"title":{"zh":"《论语·学而》","en":"Analects · Xue Er"},"url":"https://ctext.org/analects/xue-er/zh","note":{"zh":"原句用于文化认识；校园故事由团队创编。","en":"The original line introduces Chinese culture; school stories are created by the team."}},"adaptation":false}', '《论语·学而》', 'https://ctext.org/analects/xue-er/zh', 268, 60, 1, '2026-12-09T05:00:00.000Z', '2026-12-09T05:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (6, 2, 'learn-together', '每个人有长处 · 互相学习', 'Everyone has strengths · Learn together', '你擅长画画，朋友擅长搭积木，还有人很会观察植物。《论语》提醒我们，身边的人都有值得学习的地方。', '你擅长画画，朋友擅长搭积木，还有人很会观察植物。《论语》提醒我们，身边的人都有值得学习的地方。', '经典原句提供思考的起点，现代校园故事由团队创编。表达礼貌的动作可能不同，关心、尊重和认真沟通可以用适合彼此的方式实践。', '三人行，必有我师焉。', 'xué', '/images/round5/voices-drawing-ai-v1.webp', '7–12 岁', '友爱故事', '品德修养,语言表达,社交礼仪', '{"keyword":{"text":"学","pinyin":"xué","meaning":{"zh":"学，learn","en":"学 means learn."}},"question":{"zh":"遇到自己不熟悉的事情，可以怎么办？","en":"What can you do when something is unfamiliar?"},"options":[{"text":{"zh":"礼貌请教，也分享自己的经验","en":"Ask respectfully and share what I know"},"feedback":{"zh":"互相学习能让每个人的长处被看见。","en":"Learning together helps everyone’s strengths be seen."},"helpful":true},{"text":{"zh":"只相信自己，不听别人","en":"Only trust myself and ignore others"},"feedback":{"zh":"想想朋友会有什么感受，再试一种回应。","en":"Think about your friend’s feelings and try another response."},"helpful":false}],"tasks":[{"zh":"写一句可以对故事人物说的话。","en":"Write something you could say to the character."},{"zh":"画出一种关心朋友的做法。","en":"Draw a way to care for a friend."}],"reflection":{"zh":"换一个生活场景，你会怎样用到这个想法？","en":"How could you use this idea in another everyday situation?"},"source":{"title":{"zh":"《论语·述而》","en":"Analects · Shu Er"},"url":"https://ctext.org/analects/shu-er/zh","note":{"zh":"原句用于文化认识；校园故事由团队创编。","en":"The original line introduces Chinese culture; school stories are created by the team."}},"adaptation":false}', '《论语·述而》', 'https://ctext.org/analects/shu-er/zh', 305, 73, 1, '2026-12-08T06:00:00.000Z', '2026-12-08T06:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (7, 2, 'keep-promise', '答应的事情 · 诚实守约', 'A promise · Be honest and reliable', '你答应和朋友做一张海报，却发现今天来不及。守约也包括遇到困难时及时说明，一起商量新的安排。', '你答应和朋友做一张海报，却发现今天来不及。守约也包括遇到困难时及时说明，一起商量新的安排。', '经典原句提供思考的起点，现代校园故事由团队创编。表达礼貌的动作可能不同，关心、尊重和认真沟通可以用适合彼此的方式实践。', '人而无信，不知其可也。', 'xìn', '/images/round5/voices-words-ai-v1.webp', '7–12 岁', '友爱故事', '品德修养,语言表达,社交礼仪', '{"keyword":{"text":"信","pinyin":"xìn","meaning":{"zh":"认真对待约定，诚实沟通。","en":"Take promises seriously and communicate honestly."}},"question":{"zh":"无法按时完成时，怎样回应朋友？","en":"How should you respond when you cannot finish on time?"},"options":[{"text":{"zh":"及时说明原因，商量新的安排","en":"Explain promptly and agree on a new plan"},"feedback":{"zh":"诚实沟通能帮助你们修复安排和信任。","en":"Honest communication helps repair the plan and trust."},"helpful":true},{"text":{"zh":"不回应，让朋友一直等","en":"Say nothing and leave the friend waiting"},"feedback":{"zh":"想想朋友会有什么感受，再试一种回应。","en":"Think about your friend’s feelings and try another response."},"helpful":false}],"tasks":[{"zh":"写一句可以对故事人物说的话。","en":"Write something you could say to the character."},{"zh":"画出一种关心朋友的做法。","en":"Draw a way to care for a friend."}],"reflection":{"zh":"换一个生活场景，你会怎样用到这个想法？","en":"How could you use this idea in another everyday situation?"},"source":{"title":{"zh":"《论语·为政》","en":"Analects · Wei Zheng"},"url":"https://ctext.org/analects/wei-zheng/zh","note":{"zh":"原句用于文化认识；校园故事由团队创编。","en":"The original line introduces Chinese culture; school stories are created by the team."}},"adaptation":false}', '《论语·为政》', 'https://ctext.org/analects/wei-zheng/zh', 342, 86, 1, '2026-12-07T07:00:00.000Z', '2026-12-07T07:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (8, 3, 'shouZhuDaiTu', '守株待兔', 'Waiting by a stump', '一个农夫偶然得到一只撞上树桩的兔子，便放下农活天天等待。等待没能带来新的收获，田地也荒了。', '一个农夫偶然得到一只撞上树桩的兔子，便放下农活天天等待。等待没能带来新的收获，田地也荒了。', '守株待兔告诉我们，不要把一次偶然当成每次都会发生的规律。', '', 'shǒu zhū dài tù', '/images/42.webp', '6–10 岁', '寓言故事屋', '阅读理解,成语积累,思辨能力', '{"keyword":{"text":"守株待兔","pinyin":"shǒu zhū dài tù","meaning":{"zh":"一个中国成语，也是一则寓言。","en":"A Chinese idiom connected to a fable."}},"question":{"zh":"碰巧成功一次后，下一次可以怎样准备？","en":"After one lucky success, how could you prepare next time?"},"options":[{"text":{"zh":"练习和准备，同时留意情况变化","en":"Practice, prepare, and notice changes"},"feedback":{"zh":"守株待兔告诉我们，不要把一次偶然当成每次都会发生的规律。","en":"The fable asks us not to mistake one lucky event for a rule that always works."},"helpful":true},{"text":{"zh":"不看新线索，继续照旧做","en":"Ignore new clues and keep doing the same thing"},"feedback":{"zh":"看看故事里的变化，再考虑一种新办法。","en":"Notice what changes in the story, then consider a new approach."},"helpful":false}],"tasks":[{"zh":"画出故事开始和结束时发生的变化。","en":"Draw what changed between the start and end."},{"zh":"说一个可以用到这个想法的新情境。","en":"Describe a new situation where this idea could help."}],"reflection":{"zh":"你会给故事人物什么建议？为什么？","en":"What advice would you give the character, and why?"},"source":{"title":{"zh":"《韩非子·五蠹》","en":"Han Feizi · Wu Du"},"url":"https://ctext.org/hanfeizi/wu-du/zh","note":{"zh":"故事为儿童改写，讨论问题为现代设计。","en":"Retold for children; discussion questions are modern activities."}},"adaptation":false}', '《韩非子·五蠹》', 'https://ctext.org/hanfeizi/wu-du/zh', 379, 19, 1, '2026-12-06T08:00:00.000Z', '2026-12-06T08:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (9, 3, 'keZhouQiuJian', '刻舟求剑', 'Marking a boat to find a sword', '一位旅客把剑掉进河里，在船边刻下记号。船继续前进，记号跟着船走，剑却没有。到岸后，旧方法已不适合新位置。', '一位旅客把剑掉进河里，在船边刻下记号。船继续前进，记号跟着船走，剑却没有。到岸后，旧方法已不适合新位置。', '故事提醒我们根据变化调整方法。不要模仿故事中的下水行为。', '舟已行矣，而剑不行，求剑若此，不亦惑乎！', 'kè zhōu qiú jiàn', '/images/26.webp', '6–10 岁', '寓言故事屋', '阅读理解,成语积累,思辨能力', '{"keyword":{"text":"刻舟求剑","pinyin":"kè zhōu qiú jiàn","meaning":{"zh":"一个中国成语，也是一则寓言。","en":"A Chinese idiom connected to a fable."}},"question":{"zh":"找东西时，位置发生变化，你会怎么办？","en":"What would you do if the location changes while you search?"},"options":[{"text":{"zh":"观察变化，调整寻找办法并请大人帮助","en":"Notice changes, adjust the method, and ask an adult for help"},"feedback":{"zh":"故事提醒我们根据变化调整方法。不要模仿故事中的下水行为。","en":"The story asks us to adjust when circumstances change. Do not imitate entering the water."},"helpful":true},{"text":{"zh":"不看新线索，继续照旧做","en":"Ignore new clues and keep doing the same thing"},"feedback":{"zh":"看看故事里的变化，再考虑一种新办法。","en":"Notice what changes in the story, then consider a new approach."},"helpful":false}],"tasks":[{"zh":"画出故事开始和结束时发生的变化。","en":"Draw what changed between the start and end."},{"zh":"说一个可以用到这个想法的新情境。","en":"Describe a new situation where this idea could help."}],"reflection":{"zh":"你会给故事人物什么建议？为什么？","en":"What advice would you give the character, and why?"},"source":{"title":{"zh":"《吕氏春秋·察今》","en":"Lüshi Chunqiu · Cha Jin"},"url":"https://ctext.org/lv-shi-chun-qiu/cha-jin/zh","note":{"zh":"故事为儿童改写，讨论问题为现代设计。","en":"Retold for children; discussion questions are modern activities."}},"adaptation":false}', '《吕氏春秋·察今》', 'https://ctext.org/lv-shi-chun-qiu/cha-jin/zh', 416, 32, 1, '2026-12-05T01:00:00.000Z', '2026-12-05T01:00:00.000Z');
INSERT INTO zhang_contents (id, category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (10, 3, 'huJiaHuWei', '狐假虎威', 'The fox borrowing the tiger’s power', '狐狸请老虎跟在身后，让老虎看其他动物逃跑。老虎以为大家害怕狐狸，其实大家看见的是后面的老虎。', '狐狸请老虎跟在身后，让老虎看其他动物逃跑。老虎以为大家害怕狐狸，其实大家看见的是后面的老虎。', '故事里的狐狸靠老虎脱身。我们的讨论进一步思考证据与相处方式。', '', 'hú jiǎ hǔ wēi', '/images/30.webp', '6–10 岁', '寓言故事屋', '阅读理解,成语积累,思辨能力', '{"keyword":{"text":"狐假虎威","pinyin":"hú jiǎ hǔ wēi","meaning":{"zh":"一个中国成语，也是一则寓言。","en":"A Chinese idiom connected to a fable."}},"question":{"zh":"只看到表面时，怎样了解事情的原因？","en":"How can you understand a cause when you only see the surface?"},"options":[{"text":{"zh":"观察更多线索，听不同的解释","en":"Look for more clues and consider different explanations"},"feedback":{"zh":"故事里的狐狸靠老虎脱身。我们的讨论进一步思考证据与相处方式。","en":"The fox uses the tiger to escape. Our discussion extends the story to evidence and relationships."},"helpful":true},{"text":{"zh":"不看新线索，继续照旧做","en":"Ignore new clues and keep doing the same thing"},"feedback":{"zh":"看看故事里的变化，再考虑一种新办法。","en":"Notice what changes in the story, then consider a new approach."},"helpful":false}],"tasks":[{"zh":"画出故事开始和结束时发生的变化。","en":"Draw what changed between the start and end."},{"zh":"说一个可以用到这个想法的新情境。","en":"Describe a new situation where this idea could help."}],"reflection":{"zh":"你会给故事人物什么建议？为什么？","en":"What advice would you give the character, and why?"},"source":{"title":{"zh":"《战国策·楚策一》","en":"Strategies of the Warring States · Chu I"},"url":"https://ctext.org/zhan-guo-ce/chu-ce-yi/zh","note":{"zh":"故事为儿童改写，讨论问题为现代设计。","en":"Retold for children; discussion questions are modern activities."}},"adaptation":false}', '《战国策·楚策一》', 'https://ctext.org/zhan-guo-ce/chu-ce-yi/zh', 453, 45, 1, '2026-12-04T02:00:00.000Z', '2026-12-04T02:00:00.000Z');

-- zhang_comments：20 条测试数据
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (1, 1, 2, '小读者', '读完这一页，我想去窗边看看真正的树叶。', 4, 1, '2026-12-13T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (2, 1, 3, '小禾', '原来神话里的九尾狐不是现实动物，观察的时候要保持距离。', 5, 1, '2026-12-12T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (3, 2, 3, '小禾', '我喜欢“己所不欲，勿施于人”这句话，也想试着尊重朋友的选择。', 5, 1, '2026-12-12T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (4, 2, 5, '张同学', '刻舟求剑提醒我，情况变了就要换一种方法。', 4, 1, '2026-12-11T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (5, 3, 5, '张同学', '我把这一页的想法画下来了，准备带到画坊继续创作。', 4, 1, '2026-12-11T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (6, 3, 4, '林老师', '小书童讲得很清楚，我还想问一个关于这个故事的问题。', 5, 1, '2026-12-10T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (7, 4, 4, '林老师', '这个任务可以在家里完成，我打算和家人一起做。', 5, 1, '2026-12-10T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (8, 4, 2, '小读者', '读完之后，我更想了解古人是怎样记录山川的。', 4, 1, '2026-12-09T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (9, 5, 2, '小读者', '读完这一页，我想去窗边看看真正的树叶。', 4, 1, '2026-12-09T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (10, 5, 3, '小禾', '原来神话里的九尾狐不是现实动物，观察的时候要保持距离。', 5, 1, '2026-12-08T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (11, 6, 3, '小禾', '我喜欢“己所不欲，勿施于人”这句话，也想试着尊重朋友的选择。', 5, 1, '2026-12-08T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (12, 6, 5, '张同学', '刻舟求剑提醒我，情况变了就要换一种方法。', 4, 1, '2026-12-07T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (13, 7, 5, '张同学', '我把这一页的想法画下来了，准备带到画坊继续创作。', 4, 1, '2026-12-07T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (14, 7, 4, '林老师', '小书童讲得很清楚，我还想问一个关于这个故事的问题。', 5, 1, '2026-12-13T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (15, 8, 4, '林老师', '这个任务可以在家里完成，我打算和家人一起做。', 5, 1, '2026-12-13T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (16, 8, 2, '小读者', '读完之后，我更想了解古人是怎样记录山川的。', 4, 1, '2026-12-12T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (17, 9, 2, '小读者', '读完这一页，我想去窗边看看真正的树叶。', 4, 1, '2026-12-12T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (18, 9, 3, '小禾', '原来神话里的九尾狐不是现实动物，观察的时候要保持距离。', 5, 1, '2026-12-11T04:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (19, 10, 3, '小禾', '我喜欢“己所不欲，勿施于人”这句话，也想试着尊重朋友的选择。', 5, 1, '2026-12-11T03:00:00.000Z');
INSERT INTO zhang_comments (id, content_id, user_id, username, body, rating, status, created_at) VALUES (20, 10, 5, '张同学', '刻舟求剑提醒我，情况变了就要换一种方法。', 4, 1, '2026-12-10T04:00:00.000Z');

-- zhang_favorites：4 条测试数据
INSERT INTO zhang_favorites (id, user_id, content_id, created_at) VALUES (1, 2, 1, '2026-12-13T07:00:00.000Z');
INSERT INTO zhang_favorites (id, user_id, content_id, created_at) VALUES (2, 2, 3, '2026-12-11T07:00:00.000Z');
INSERT INTO zhang_favorites (id, user_id, content_id, created_at) VALUES (3, 2, 5, '2026-12-09T07:00:00.000Z');
INSERT INTO zhang_favorites (id, user_id, content_id, created_at) VALUES (4, 2, 7, '2026-12-07T07:00:00.000Z');

-- zhang_notes：3 条测试数据
INSERT INTO zhang_notes (id, user_id, content_id, text, audio_path, created_at) VALUES (1, 2, 1, '我想把九尾狐画成一只安静观察森林的小狐狸，而不是会抓小动物的狐狸。', '', '2026-12-13T08:00:00.000Z');
INSERT INTO zhang_notes (id, user_id, content_id, text, audio_path, created_at) VALUES (2, 2, 2, '立春这天，我在窗边找到一片新叶子，颜色比冬天浅。', '', '2026-12-12T08:00:00.000Z');
INSERT INTO zhang_notes (id, user_id, content_id, text, audio_path, created_at) VALUES (3, 2, 3, '“己所不欲，勿施于人”可以用于借东西：先问一问朋友愿不愿意。', '', '2026-12-11T08:00:00.000Z');

-- zhang_artworks：5 条测试数据
INSERT INTO zhang_artworks (id, user_id, title, prompt, image_path, kind, likes, status, created_at) VALUES (1, 2, '山海同桌', '两个孩子在木桌旁展示山峰与海浪的画', '/images/round5/voices-drawing-ai-v1.webp', 'aigc', 12, 1, '2026-12-13T09:00:00.000Z');
INSERT INTO zhang_artworks (id, user_id, title, prompt, image_path, kind, likes, status, created_at) VALUES (2, 2, '一起造小船', '孩子们在院子里看一只木船模型', '/images/round5/voices-boat-ai-v1.webp', 'aigc', 9, 1, '2026-12-12T09:00:00.000Z');
INSERT INTO zhang_artworks (id, user_id, title, prompt, image_path, kind, likes, status, created_at) VALUES (3, 2, '九尾狐伙伴', '青丘山间的九尾狐插画', '/images/31.webp', 'handdraw', 18, 1, '2026-12-11T09:00:00.000Z');
INSERT INTO zhang_artworks (id, user_id, title, prompt, image_path, kind, likes, status, created_at) VALUES (4, 2, '一页空白', '画纸、毛笔与彩色铅笔的静物', '/images/storybook-refresh/reader-paper-ai-v1.webp', 'handdraw', 7, 1, '2026-12-10T09:00:00.000Z');
INSERT INTO zhang_artworks (id, user_id, title, prompt, image_path, kind, likes, status, created_at) VALUES (5, 2, '湖山远望', '青绿山水与湖岸柳树', '/images/storybook-refresh/boat-river-ai-v1.webp', 'aigc', 15, 1, '2026-12-09T09:00:00.000Z');

-- zhang_learning：22 条测试数据
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (1, 2, 'page_view', 'index.html', '首页', NULL, 90000, '2026-12-13T01:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (2, 3, 'page_view', 'list.html', '全部课程', NULL, 116000, '2026-12-13T02:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (3, 5, 'page_view', 'detail.html?id=2', '九尾狐 · 山林观察员', 2, 142000, '2026-12-13T03:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (4, 2, 'page_view', 'list.html', '全部课程', NULL, 108000, '2026-12-12T01:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (5, 3, 'page_view', 'detail.html?id=2', '九尾狐 · 山林观察员', 2, 134000, '2026-12-12T02:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (6, 5, 'page_view', 'reading.html', '发现之书', NULL, 160000, '2026-12-12T03:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (7, 2, 'page_view', 'detail.html?id=2', '九尾狐 · 山林观察员', 2, 126000, '2026-12-11T01:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (8, 3, 'page_view', 'reading.html', '发现之书', NULL, 152000, '2026-12-11T02:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (9, 5, 'page_view', 'studio.html', '奇幻画坊', NULL, 178000, '2026-12-11T03:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (10, 2, 'page_view', 'reading.html', '发现之书', NULL, 144000, '2026-12-10T01:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (11, 3, 'page_view', 'studio.html', '奇幻画坊', NULL, 170000, '2026-12-10T02:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (12, 5, 'page_view', 'index.html', '首页', NULL, 196000, '2026-12-10T03:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (13, 2, 'page_view', 'studio.html', '奇幻画坊', NULL, 162000, '2026-12-09T01:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (14, 3, 'page_view', 'index.html', '首页', NULL, 188000, '2026-12-09T02:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (15, 5, 'page_view', 'list.html', '全部课程', NULL, 214000, '2026-12-09T03:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (16, 2, 'page_view', 'index.html', '首页', NULL, 180000, '2026-12-08T01:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (17, 3, 'page_view', 'list.html', '全部课程', NULL, 206000, '2026-12-08T02:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (18, 5, 'page_view', 'detail.html?id=2', '九尾狐 · 山林观察员', 2, 232000, '2026-12-08T03:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (19, 2, 'page_view', 'list.html', '全部课程', NULL, 198000, '2026-12-07T01:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (20, 3, 'page_view', 'detail.html?id=2', '九尾狐 · 山林观察员', 2, 224000, '2026-12-07T02:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (21, 5, 'page_view', 'reading.html', '发现之书', NULL, 250000, '2026-12-07T03:00:00.000Z');
INSERT INTO zhang_learning (id, user_id, action, page, title, content_id, duration_ms, created_at) VALUES (22, NULL, 'page_view', 'index.html', '首页', NULL, 45000, '2026-12-13T00:00:00.000Z');

-- zhang_reading_volumes：4 条测试数据
INSERT INTO zhang_reading_volumes (id, title, title_en, subtitle, subtitle_en, cover, sort_order) VALUES ('mountains', '第一卷 · 走进山海', 'Volume I · Into Shanhai', '青丘九尾狐与山林观察', 'The Qingqiu fox and forest observation', '/images/round2/qingqiu-forest-ai-v1.webp', 1);
INSERT INTO zhang_reading_volumes (id, title, title_en, subtitle, subtitle_en, cover, sort_order) VALUES ('changes', '第二卷 · 看见变化', 'Volume II · Notice change', '刻舟求剑与身边的线索', 'The boat-and-sword story and clues around us', '/images/storybook-refresh/boat-river-ai-v1.webp', 2);
INSERT INTO zhang_reading_volumes (id, title, title_en, subtitle, subtitle_en, cover, sort_order) VALUES ('voices', '第三卷 · 听见彼此', 'Volume III · Hear each other', '中国故事里的体谅、选择与信任', 'Care, choice and trust in Chinese stories', '/images/round2/friendship-garden-ai-v1.webp', 3);
INSERT INTO zhang_reading_volumes (id, title, title_en, subtitle, subtitle_en, cover, sort_order) VALUES ('creation', '创作与收尾', 'Create & look back', '', '', '/images/round2/mountain-hero-ai-v1.webp', 4);

-- zhang_reading_pages：17 条测试数据
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('mountain', 'mountains', '「山」字，哪里像山峰？', 'Which parts of 山 resemble the peaks?', '', 'reading', '', '{"version":1,"type":"classic","goal":"从字形发现文化线索","paragraphs":["看看「山」三个竖起的部分：像不像高低不同的山峰？文字可以帮助我们把看到的形状留下来。","这是现代识字观察活动。你可以说说见过的山，也可以只观察书中的图，不必外出寻找。"],"quote":"山","gloss":"山 · shān：表示山。这里观察字形与山峰的相似之处。","image":"/images/storybook-refresh/mountain-peaks-ai-v1.webp","imageAlt":"层叠山峰的现代插画","label":"现代识字活动","tasks":["看看三个竖起部分的高低","用手指在桌面描一个山字"],"prompt":"哪一笔最像山峰？","action":"描一个山形，再解释。"}', 1);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('old-text', 'mountains', '古书写了九尾狐的哪些特点？', 'Which fox features does the text describe?', 'fox-observe', 'fox', '1', '{"version":1,"type":"classic","goal":"用原句核对特点","paragraphs":["「其状如狐」说形状像狐狸，「而九尾」说有九条尾巴。先找原句直接写出的特点，再看插画。","这是古人的神话想象，可以作为阅读材料，不能当作现代野生动物调查记录。"],"quote":"有兽焉，其状如狐而九尾。","gloss":"状：样子。如：像。九尾：九条尾巴。","label":"神话想象 · 原句节选","source":{"title":"《山海经·南山经》","url":"https://ctext.org/shan-hai-jing/nan-shan-jing/zh","note":"原句节选，白话为儿童改写；插画为现代创作。"},"tasks":["找到原句里的「狐」","解释「九尾」"],"prompt":"原句直接告诉我……","action":"用原句支持判断。"}', 2);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('sources', 'mountains', '哪些特点来自原句，哪些来自插画？', 'Which details come from the text or the picture?', 'fox-observe', 'fox', '2', '{"version":1,"type":"compare","goal":"区分文字证据与插画创作","paragraphs":["把「原句写到了」和「画家补充了」分开。图中既可能有文字线索，也可能有画家设计的颜色、姿势和环境。"],"image":"/images/round2/nine-tailed-fox-ai-v1.webp","imageAlt":"Nine-tailed fox illustration for comparing text and image","label":"来源辨认","source":{"title":"《山海经·南山经》","url":"https://ctext.org/shan-hai-jing/nan-shan-jing/zh","note":"原句节选，白话为儿童改写；插画为现代创作。"},"columns":[{"title":"古籍文字","text":"节选写形状像狐狸、有九条尾巴，没有说明画面的具体颜色和姿势。"},{"title":"现代插画","text":"画家可以设计姿势、配色和背景，不能全说成古籍记载。"}],"choices":[{"text":"九条尾巴可以用这段原句核对","feedback":"「而九尾」是直接的文字线索。","helpful":true},{"text":"图里的颜色一定都写在原句里","feedback":"颜色可能来自现代创作，需要分开说明。","helpful":false}],"tasks":["找一个原句特点","找一个插画补充的细节"],"prompt":"文字证据……插画创作……","action":"选判断，解释依据。"}', 3);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('field-guide', 'mountains', '做一张自己的山海图鉴', 'Make your own Shanhai field guide', 'fox-observe', 'fox', '3', '{"version":1,"type":"task","goal":"制作有来源的小图鉴","paragraphs":["画图鉴时，写下形象特点、证据来源和自己的设计。标明原句、插画或我的创作，让别人读懂。","现实观察可用窗外叶子或已有照片，与神话形象分别记录。"],"label":"现代创作活动","source":{"title":"《山海经·南山经》","url":"https://ctext.org/shan-hai-jing/nan-shan-jing/zh","note":"原句节选，白话为儿童改写；插画为现代创作。"},"safety":"只在安全窗边或由大人陪同观察；远离危险、告知可信赖的大人。不攀爬、不临水、不捕捉或喂食动物。","tasks":["选原句里的特点","描述自己的设计","分别标明来源"],"prompt":"特点……来源……设计……","action":"去画坊画图鉴，补上来源说明。","link":{"page":"studio.html","label":"制作我的图鉴"}}', 4);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('boat', 'changes', '船走了，记号还管用吗？', 'The boat moved. Does the mark still help?', 'keZhouQiuJian', 'boat', 'stage', '{"version":1,"type":"scene","goal":"追踪船、剑与记号","paragraphs":["剑落水，旅客在船边刻记号。船继续前行，记号随船走，剑却没有随船移动。","到岸后仍按记号找剑，会有什么问题？把船在动与剑留在原处一起想。"],"image":"/images/storybook-refresh/boat-sword-model-ai-v1.webp","imageAlt":"简化模型展示船剑位置","label":"中国寓言 · 儿童改写","source":{"title":"《吕氏春秋·察今》","url":"https://ctext.org/lv-shi-chun-qiu/cha-jin/zh","note":"原句以简体展示，情节为儿童改写，图画为现代示意。"},"safety":"只用纸面模型，不模仿下水找物。远离危险、告知可信赖的大人。","tasks":["指出移动的对象","指出留在原处的对象"],"prompt":"船……剑……所以记号……","action":"用三句话解释位置关系。"}', 5);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('boat-words', 'changes', '记号失效之后', 'When the mark stops helping', 'keZhouQiuJian', 'boat', 'explanation', '{"version":1,"type":"classic","goal":"解释旧记号为何失效","paragraphs":["「舟已行矣」说船已前行；「而剑不行」说剑未随船走。旧记号不再表示原来的落点。","方法要随情境检查。联系找书等安全场景，不把寓言当临水实践指南。"],"quote":"舟已行矣，而剑不行。","gloss":"舟：船。行：移动、前行。这里对比两个对象。","label":"寓言原句节选","source":{"title":"《吕氏春秋·察今》","url":"https://ctext.org/lv-shi-chun-qiu/cha-jin/zh","note":"原句以简体展示，情节为儿童改写，图画为现代示意。"},"safety":"物品落水要远离危险、告知可信赖的大人。","tasks":["解释「剑不行」","想一个需要更新位置线索的场景"],"prompt":"情况变化后要重新确认……","action":"用原句两部分解释。"}', 6);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('to-voices', 'changes', '两条线索，怎样帮助判断？', 'How do clues help us judge?', '', 'transition', '', '{"version":1,"type":"scene","goal":"从线索走向倾听","paragraphs":["判断位置要同时看船与剑，理解朋友可以听两个人的想法。但感受不能像物品位置那样猜定。","小林想借木船，小禾想继续制作。先问先听再回应，没有听到的话不要替朋友编出来。"],"image":"/images/round3/friend-listening-ai-v1.webp","imageAlt":"倾听朋友的现代插画","label":"现代导读 · 倾听练习","tasks":["分清已知与未知","准备礼貌询问的问题"],"prompt":"我知道……还想问……","action":"带着问题进入第三卷。"}', 7);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('friend-story', 'voices', '朋友之间，怎样建立信任？', 'How is trust built between friends?', 'friend-boundaries', 'friend', '0', '{"version":1,"type":"scene","goal":"认识两个不同愿望","paragraphs":["小林想借小禾制作中的木船。小禾说还没做完，想继续做。双方都可以表达自己的需要。","这是现代创编的借物故事，借《论语》古句思考体谅，不把校园情境说成原文。"],"image":"/images/round5/voices-boat-ai-v1.webp","imageAlt":"孩子围绕木船表达想法","label":"现代创编","source":{"title":"《论语·颜渊》12.2","url":"https://ctext.org/analects/yan-yuan/zh","note":"借船故事是现代创编，不是古籍原文里的故事。"},"tasks":["说出小林的愿望","说出小禾的选择"],"prompt":"小林……小禾……","action":"先复述，再回应。"}', 8);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('friend-voices', 'voices', '故事里的角色怎么想？', 'What are the characters thinking?', 'friend-boundaries', 'friend', '1', '{"version":1,"type":"compare","goal":"分开听，不替人答应","paragraphs":["想借的愿望可以表达，暂时不借的选择也要尊重。理解朋友不等于必须借出物品。"],"label":"现代情境 · 角色视角","source":{"title":"《论语·颜渊》12.2","url":"https://ctext.org/analects/yan-yuan/zh","note":"借船故事是现代创编，不是古籍原文里的故事。"},"columns":[{"title":"小林说","text":"我喜欢这条船，想试着玩。不能借，有一点失望。"},{"title":"小禾说","text":"我想先做完木船，现在不方便借，不代表不愿交朋友。"}],"choices":[{"text":"确认意思，再表达愿望","feedback":"给双方留下表达和选择空间。","helpful":true},{"text":"不借船就一定不是朋友","feedback":"不能凭一次选择断定关系。先听理由。","helpful":false}],"tasks":["复述对方原话","分清原话与猜测"],"prompt":"原话……我的猜测……","action":"找对方真正说过的话。"}', 9);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('friend-reply', 'voices', '面对为难的选择，可以怎样回应？', 'How might we respond to a difficult choice?', 'friend-boundaries', 'friend', '2', '{"version":1,"type":"compare","goal":"比较不同合理回应","paragraphs":["礼貌可以有不同说法。表达失望或建议其他活动都可以，但要给朋友选择，不把借物当交友条件。"],"label":"现代创编 · 回应练习","source":{"title":"《论语·颜渊》12.2","url":"https://ctext.org/analects/yan-yuan/zh","note":"借船故事是现代创编，不是古籍原文里的故事。"},"columns":[{"title":"表达愿望","text":"「我喜欢这条船，想玩一会儿。」不必藏起感受。"},{"title":"尊重边界","text":"「你可以先做完，我们画条河好吗？」询问而不替对方决定。"}],"choices":[{"text":"有点失望，不过你可以先做完。","feedback":"表达感受，也尊重朋友的选择。","helpful":true},{"text":"我们先画一条河，好吗？","feedback":"这是另一种合理回应，给朋友选择。","helpful":true},{"text":"不借给我，就不能和我玩。","feedback":"这会给压力。试着说愿望，也接受对方选择。","helpful":false}],"tasks":["试读一种回应","用自己的话再说一种"],"prompt":"我会说……因为……","action":"选一种，再尝试自己的说法。"}', 10);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('friend-words', 'voices', '我怎样表达自己的想法？', 'How can I express what I think?', 'friend-boundaries', 'friend', '3', '{"version":1,"type":"classic","goal":"体谅也保留表达","paragraphs":["「己所不欲，勿施于人」启发我们：不愿被强迫，也不要强迫别人。现代应用要结合情境讨论。","可以说「我很想玩」，也承认朋友不借的选择。体谅不要求每次说同一句话。"],"quote":"己所不欲，勿施于人。","gloss":"己：自己。欲：想要。以古句作为体谅的思考起点。","label":"经典原句 · 现代应用","source":{"title":"《论语·颜渊》12.2","url":"https://ctext.org/analects/yan-yuan/zh","note":"借船故事是现代创编，不是古籍原文里的故事。"},"tasks":["说自己不喜欢被怎样强迫","改写尊重选择的一句话"],"prompt":"希望别人怎样对我？我怎样对别人？","action":"用回应说明古句启发。"}', 11);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('practice', 'voices', '这个故事，带来什么发现？', 'What can this story help us discover?', 'friend-boundaries', 'practice', '', '{"version":1,"type":"task","goal":"把想法带到新情境","paragraphs":["把木船换成没读完的书。你想借，朋友想先读完。倾听、表达、尊重的方法还能怎样用？","不急着猜标准答案，先说双方需要，再写愿意尝试的交流。"],"label":"现代迁移练习","source":{"title":"《论语·颜渊》12.2","url":"https://ctext.org/analects/yan-yuan/zh","note":"借船故事是现代创编，不是古籍原文里的故事。"},"tasks":["说双方需要","写表达愿望的话","写接受选择的话"],"prompt":"想借朋友的书时我会……","action":"完成三步回应。"}', 12);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('inspiration', 'creation', '选一个想留下的发现', 'Choose a discovery to keep', '', 'inspiration', '', '{"version":1,"type":"task","goal":"选一个创作主题","paragraphs":["回看发现，选最想画的片段：文字里的九尾狐、船剑的位置，或朋友的一句话。先选一个主题。","想想观众看什么才能理解。留清楚的线索，比把所有故事塞进画面容易说明。"],"summary":true,"label":"现代创作准备","tasks":["从摘要选一个主题","写希望画面表达的意思"],"prompt":"我选……因为……","action":"把发现变成创作说明。","link":{"page":"studio.html","label":"带主题去画坊"}}', 13);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('studio', 'creation', '把发现，画成我的一页', 'Draw a page of my own', '', 'studio', '', '{"version":1,"type":"task","goal":"让画面表达发现","paragraphs":["先画主体，再补线索：船在新位置，剑留在原处；或用对话框写双方愿望。","画坊可以手绘、修改和下载作品；登录后可以保存作品。"],"label":"现代创作 · 手绘","tasks":["画主体和线索","给作品命名","保存或下载"],"prompt":"想表达……保留的线索……","action":"去手绘，再回到书中。","link":{"page":"studio.html","label":"打开手绘画坊"}}', 14);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('reader', 'creation', '画面之外，还想说什么？', 'What else would you like to say?', '', 'reader', '', '{"version":1,"type":"result","goal":"给作品补一段说明","paragraphs":["只看画面，读者能明白发现吗？写「画了什么」「灵感来自哪里」和「自己的想法」。","分清原句、现代故事与现实观察，不把自己的设计说成古籍记载。"],"image":"/images/storybook-refresh/reader-paper-ai-v1.webp","imageAlt":"纸张和阅读场景","label":"我的创作说明","tasks":["介绍画面内容","标明来源与创作"],"prompt":"画了……灵感来自……表达……","action":"写说明，再回看作品。","link":{"page":"gallery.html","label":"去画廊看看"}}', 15);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('my-book', 'creation', '我的山海发现之书', 'My book of discoveries', '', 'personal', '', '{"version":1,"type":"result","goal":"回看自己的发现","paragraphs":["书中不只记录页数，还留下愿意解释的线索。看下面的摘要，说说自己与开始时有何不同。","导出包含当前范围的已读页与发现，账号作品在个人中心。已读由你主动标记，不把打开算作读懂。"],"label":"个人学习成果","tasks":["回看一条发现","导出需要保留的档案"],"prompt":"现在多发现了……","action":"看摘要，或导出档案。","summary":true,"link":{"page":"profile.html","label":"查看我的成果"}}', 16);
INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, content_json, sort_order) VALUES ('next', 'creation', '下一次好奇，从哪里开始？', 'Where will curiosity take me next?', '', 'next', '', '{"version":1,"type":"result","goal":"留下下一次好奇","paragraphs":["今天的发现可成为新问题：还有什么神话形象？什么会改变位置？朋友还可以怎样交流？","选路线或继续未读页，不必一次完成全部。留下的问题会让下次阅读更有方向。"],"label":"下一次探索","tasks":["选想继续的路线","留下新问题"],"prompt":"下次探索……问题……","action":"选择路线，继续发现。","summary":true,"link":{"page":"list.html","label":"选择下一条路线"}}', 17);

COMMIT;
PRAGMA foreign_keys = ON;
