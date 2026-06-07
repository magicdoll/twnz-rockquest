# RockQuest — Claude Code Prompt
## ระบบสื่อการเรียนรู้วิทยาศาสตร์ "นักสำรวจหินน้อย" ชั้นประถมศึกษาปีที่ 1

---

## 🎯 ภาพรวมโปรเจกต์

### ชื่อระบบ
**RockQuest** (ร็อคเควส) — *นักสำรวจหินน้อย*

### วัตถุประสงค์
RockQuest คือเว็บแอปพลิเคชันสื่อการเรียนรู้เชิงเกมสำหรับนักเรียนชั้นประถมศึกษาปีที่ 1 ออกแบบมาเพื่อช่วยให้เด็กเรียนรู้หน่วยการเรียนรู้ที่ 7 "หินในธรรมชาติ" จากหนังสือเรียนรายวิชาพื้นฐานวิทยาศาสตร์และเทคโนโลยี ชั้นประถมศึกษาปีที่ 1 (ตัวชี้วัด ว ๓.๒ ป.๑/๑)

### เด็กจะได้เรียนรู้อะไร
- รู้จักหิน 5 ชนิด: หินพัมมิซ, หินดินดาน, หินอ่อน, กรวด, หินแกรนิต
- สังเกตลักษณะภายนอกของหิน: สี, ลวดลาย, เนื้อหิน, ความแข็ง
- รู้จักแหล่งที่พบหินในธรรมชาติ
- รู้จักประโยชน์ของหินในชีวิตประจำวัน
- ฝึกทักษะการสังเกต, เปรียบเทียบ, จัดจำแนก

### ระบบช่วยอะไร
- เด็กเรียนรู้ผ่านการเล่นเกม ไม่ใช่การท่องจำ
- ครูสามารถติดตามความก้าวหน้าของนักเรียนแต่ละคนได้
- เด็กเล่นซ้ำได้เรื่อย ๆ ผ่านระบบการ์ดสะสมและระดับความยาก
- รองรับการเรียนรู้ด้วยตัวเองทั้งในห้องเรียนและที่บ้าน

---

## 🛠️ Tech Stack

```
Frontend : React 18 + Vite + Bootstrap 5 + Axios
Backend  : Node.js + Express.js
Database : MySQL 8 (ผ่าน Docker)
Runtime  : Node.js 18+
```

**หมายเหตุสำคัญ:**
- ออกแบบเพื่อ **iPad แนวนอน (Landscape) เป็นหลัก** ขนาด viewport ขั้นต่ำ 1024×768
- ทุกปุ่มและ interactive element ต้องใช้งานได้ด้วยนิ้วสัมผัส (touch-first)
- ขนาดปุ่มขั้นต่ำ 60×60px
- รองรับ Drag & Drop ด้วย touch events (ใช้ react-dnd หรือ @dnd-kit/core)
- Full screen mode (ไม่มี browser UI รบกวน)

---

## 📁 Folder Structure

```
rockquest/
├── frontend/
│   ├── public/
│   │   └── assets/
│   │       ├── rocks/          ← placeholder รูปหิน (ใช้ colored blocks ก่อน)
│   │       ├── mascot/         ← placeholder มาสคอต
│   │       ├── backgrounds/    ← placeholder background
│   │       └── ui/             ← icons, buttons
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── StarRating.jsx
│   │   │   │   └── LoadingScreen.jsx
│   │   │   ├── pocket/
│   │   │   │   ├── PocketModal.jsx
│   │   │   │   ├── CardSlot.jsx
│   │   │   │   └── CardDetail.jsx
│   │   │   ├── games/
│   │   │   │   ├── Game1Explorer.jsx    ← สำรวจหิน
│   │   │   │   ├── Game2Memory.jsx      ← จำลักษณะ
│   │   │   │   ├── Game3Test.jsx        ← ทดสอบและใช้งาน
│   │   │   │   └── MysteryGame.jsx      ← หินลึกลับ
│   │   │   └── rock/
│   │   │       ├── RockCard.jsx
│   │   │       └── RockPlaceholder.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── HomePage.jsx             ← Rock Selection
│   │   │   ├── RockDetailPage.jsx       ← 3 games per rock
│   │   │   ├── GamePage.jsx             ← wrapper สำหรับทุก game
│   │   │   └── ResultPage.jsx
│   │   ├── hooks/
│   │   │   ├── useStudent.js
│   │   │   ├── useRockProgress.js
│   │   │   └── useDragDrop.js
│   │   ├── services/
│   │   │   ├── api.js                   ← axios instance
│   │   │   ├── studentService.js
│   │   │   ├── progressService.js
│   │   │   └── rockService.js
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── rocks.js
│   │   │   ├── progress.js
│   │   │   └── cards.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── rockController.js
│   │   │   ├── progressController.js
│   │   │   └── cardController.js
│   │   ├── models/
│   │   │   └── db.js                    ← MySQL connection pool
│   │   └── middleware/
│   │       └── errorHandler.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── docker/
    ├── docker-compose.yml
    ├── .env
    └── mysql/
        └── init.sql                     ← schema + seed data
```

---

## 🗄️ Database Schema

```sql
-- init.sql

CREATE DATABASE IF NOT EXISTS rockquest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rockquest_db;

-- นักเรียน
CREATE TABLE students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(20) NOT NULL UNIQUE,  -- รหัสนักเรียน
  name        VARCHAR(100) NOT NULL,         -- ชื่อ-นามสกุล
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ชนิดหิน (seed data)
CREATE TABLE rock_types (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  slug            VARCHAR(50) NOT NULL UNIQUE,  -- pumice, shale, marble, gravel, granite
  name_th         VARCHAR(100) NOT NULL,
  name_en         VARCHAR(100) NOT NULL,
  color_desc      VARCHAR(100),    -- เช่น "เทาเข้ม"
  pattern_desc    VARCHAR(100),    -- เช่น "ลวดลายไม่เป็นชั้น"
  texture_desc    VARCHAR(100),    -- เช่น "เนื้อหยาบ มีรูพรุน"
  hardness_desc   VARCHAR(100),    -- เช่น "อ่อน (เป็นรอยเมื่อขูดด้วยเหรียญ)"
  uses_desc       TEXT,            -- ประโยชน์
  fun_fact        TEXT,            -- ข้อมูลน่ารู้
  source_thailand VARCHAR(200),    -- แหล่งที่พบในไทย
  display_order   INT DEFAULT 0,   -- ลำดับแสดงผล
  image_placeholder VARCHAR(20)    -- hex color สำหรับ placeholder เช่น "#888780"
);

-- game sessions (บันทึกการเล่นแต่ละครั้ง)
CREATE TABLE game_sessions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  rock_type_id  INT NOT NULL,
  game_number   TINYINT NOT NULL,        -- 1, 2, 3 หรือ 0 = mystery game
  stars         TINYINT NOT NULL DEFAULT 0,  -- 0-3
  score         INT DEFAULT 0,
  completed_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (rock_type_id) REFERENCES rock_types(id)
);

-- การ์ดของนักเรียนแต่ละคน
CREATE TABLE student_cards (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  rock_type_id  INT,                     -- NULL = mystery card (ใบที่ 6)
  card_level    TINYINT NOT NULL DEFAULT 0,
  -- 0 = ยังไม่ได้การ์ด
  -- 1 = ธรรมดา (ผ่าน game 1)
  -- 2 = สำรวจ  (ผ่าน game 2)
  -- 3 = แรร์   (ผ่าน game 3 + ดาวพอ)
  -- 4 = ลึกลับ (mystery card ใบที่ 6)
  obtained_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_student_rock (student_id, rock_type_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (rock_type_id) REFERENCES rock_types(id)
);

-- Seed: ข้อมูลหิน 5 ชนิด
INSERT INTO rock_types (slug, name_th, name_en, color_desc, pattern_desc, texture_desc, hardness_desc, uses_desc, fun_fact, source_thailand, display_order, image_placeholder) VALUES
('pumice',  'หินพัมมิซ',   'Pumice',  'สีเทาเข้ม',       'ลวดลายไม่เป็นชั้น', 'เนื้อหยาบ มีรูพรุน',  'อ่อน (เป็นรอยเมื่อขูดด้วยเหรียญ)', 'ใช้ขัดผิว, กรองน้ำ', 'เกิดจากลาวาภูเขาไฟที่เย็นตัวอย่างรวดเร็ว', 'พบที่จังหวัดกาญจนบุรี', 1, '#7a7a7a'),
('shale',   'หินดินดาน',   'Shale',   'สีน้ำตาลเข้ม',    'ลวดลายไม่เป็นชั้น', 'เนื้อละเอียด',         'อ่อน (เป็นรอยเมื่อขูดด้วยเหรียญ)', 'ใช้ทำอิฐ, เซรามิก',  'เกิดจากตะกอนดินเหนียวทับถม',           'พบทั่วทุกภาคของไทย',  2, '#8B6914'),
('marble',  'หินอ่อน',     'Marble',  'สีเทาอ่อน',        'ลวดลายเรียงเป็นชั้น (มองไม่ชัด)', 'เนื้อละเอียด', 'แข็ง (ไม่เป็นรอยเมื่อขูดด้วยเหรียญ)', 'ใช้สร้างอาคาร, ประติมากรรม, พื้น', 'หินอ่อนคือหินปูนที่ผ่านความร้อนและแรงดัน', 'พบที่จังหวัดสระบุรี, กาญจนบุรี', 3, '#C0C0C0'),
('gravel',  'กรวด',        'Gravel',  'สีผสม (เทา/น้ำตาล)', 'ลวดลายผสม',       'เนื้อหยาบ ก้อนกลมมน', 'ปานกลาง', 'ใช้ถมพื้น, ทำทางเดิน, ก่อสร้าง', 'กรวดเกิดจากการสึกกร่อนของหินโดยน้ำ', 'พบตามแม่น้ำทั่วประเทศ', 4, '#A09070'),
('granite', 'หินแกรนิต',   'Granite', 'สีเทาอมชมพู มีจุดแร่หลายสี', 'ลวดลายแบบจุดและผลึก', 'เนื้อหยาบ', 'แข็งมาก (ไม่เป็นรอยเมื่อขูดด้วยเหรียญ)', 'ใช้ทำเคาน์เตอร์, พื้น, อาคาร', 'หินแกรนิตเป็นหินอัคนีที่แข็งที่สุดชนิดหนึ่ง', 'พบที่เกาะสมุย, กาญจนบุรี', 5, '#C8A898');
```

---

## 🔌 API Endpoints

### Auth
```
POST /api/auth/login          body: { student_id }           → { student } หรือ error ถ้าไม่พบ
POST /api/auth/register       body: { student_id, name }     → { student }
GET  /api/auth/check/:id      params: student_id             → { exists: bool, student? }
```

### Rocks
```
GET  /api/rocks                                              → รายการหินทั้ง 5 + placeholder color
GET  /api/rocks/:slug                                        → ข้อมูลหินชนิดนั้น
```

### Progress
```
GET  /api/progress/:studentId                               → progress ทั้งหมดของนักเรียน
GET  /api/progress/:studentId/rock/:rockSlug                → progress ของหินชนิดนั้น (best stars ต่อ game)
POST /api/progress/save       body: { studentId, rockSlug, gameNumber, stars, score } → บันทึกผล
```

### Cards
```
GET  /api/cards/:studentId                                  → การ์ดทั้งหมดของนักเรียน (6 slots)
POST /api/cards/upgrade       body: { studentId, rockSlug, cardLevel } → อัพเกรดการ์ด
POST /api/cards/mystery       body: { studentId }           → unlock mystery card (ถ้า criteria ครบ)
```

---

## 📱 หน้าจอทั้งหมด (Pages)

---

### 1. LoginPage `/login`

**วัตถุประสงค์:** นักเรียนเข้าระบบด้วยรหัสนักเรียน

**Layout (iPad Landscape):**
```
┌─────────────────────────────────────────┐
│           RockQuest Logo + Mascot       │
│                                         │
│   ┌─────────────────────────────┐       │
│   │  รหัสนักเรียน: [___________]│       │
│   │                             │       │
│   │     [เข้าสู่ระบบ]           │       │
│   │                             │       │
│   │  ยังไม่มีบัญชี? [สมัครใหม่]│       │
│   └─────────────────────────────┘       │
└─────────────────────────────────────────┘
```

**Logic:**
1. กรอกรหัสนักเรียน → กด "เข้าสู่ระบบ"
2. เรียก `GET /api/auth/check/:id`
3. ถ้าพบ → แสดง popup แสดงชื่อ "สวัสดี [ชื่อ]! ใช่คุณหรือเปล่า?" → ยืนยัน → เข้าสู่ HomePage
4. ถ้าไม่พบ → แสดงข้อความ "ไม่พบรหัสนักเรียน กรุณาสมัครใหม่"
5. บันทึก `{ studentId, name }` ไว้ใน localStorage และ Context

**Popup: ยืนยันตัวตน**
```
┌────────────────────────┐
│   🪨 พบบัญชีของคุณ!   │
│                        │
│   [รูปมาสคอต]          │
│   ชื่อ: น้องหิน        │
│   รหัส: 12345          │
│                        │
│  [ใช่ เข้าเลย!] [ไม่ใช่]│
└────────────────────────┘
```

---

### 2. RegisterPage `/register`

**วัตถุประสงค์:** สร้างบัญชีนักเรียนใหม่

**Layout:**
```
┌─────────────────────────────────────────┐
│           สมัครสมาชิกใหม่               │
│                                         │
│   รหัสนักเรียน: [___________________]   │
│   ชื่อ-นามสกุล: [___________________]   │
│                                         │
│         [สมัครสมาชิก]                   │
│         [← กลับ]                        │
└─────────────────────────────────────────┘
```

**Logic:**
1. กรอก student_id + name
2. Validate: student_id ต้องไม่ซ้ำ
3. เรียก `POST /api/auth/register`
4. สำเร็จ → redirect ไป HomePage

---

### 3. HomePage `/` (Rock Selection)

**วัตถุประสงค์:** หน้าหลัก เลือกหินที่อยากเรียน

**Layout (iPad Landscape Fullscreen):**
```
┌──────────────────────────────────────────────────────────┐
│  RockQuest    👤 น้องหิน    [🎒 Pocket Card]  [ออกจากระบบ]│
├──────────────────────────────────────────────────────────┤
│                                                          │
│    เลือกหินที่อยากสำรวจ!                                  │
│                                                          │
│  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐           │
│  │ 🪨  │  │ 🪨  │  │ 🪨  │  │ 🪨  │  │ 🪨  │           │
│  │[blr]│  │[blr]│  │[clr]│  │[blr]│  │[blr]│           │
│  │พัมมิซ│  │ดินดาน│  │หินอ่อน│  │กรวด│  │แกรนิต│        │
│  │ ●●○ │  │ ●○○ │  │ ○○○ │  │ ○○○ │  │ ○○○ │           │
│  └─────┘  └─────┘  └─────┘  └─────┘  └─────┘           │
│                                                          │
│  progress bar: สำรวจแล้ว 2/5 หิน ████░░░░░░             │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

**รายละเอียด:**
- หินแต่ละก้อนแสดงเป็น **card ขนาดใหญ่** สัมผัสได้สบาย
- รูปหินตอนนี้ใช้ **colored block** (สี hex จาก `image_placeholder` ในฐานข้อมูล) แทนรูปจริง
- ถ้าหินยังไม่ได้เล่นเลย → รูปแสดงเป็น **blur + grayscale** มาก
- ถ้าเล่นแล้วได้การ์ด → รูปจะชัดขึ้นตามระดับการ์ด
- แสดง star progress (เกม 1, 2, 3 แต่ละเกมได้กี่ดาว)
- ปุ่ม **Pocket Card** (กระเป๋าหิน) อยู่มุมบนขวา → เปิด Modal

**Visual states ของ rock card บน HomePage:**
```
ยังไม่เล่น   → placeholder block สี + blur มาก + opacity 60%
ธรรมดา (Lv1) → placeholder block สี + blur นิดหน่อย + opacity 80%
สำรวจ  (Lv2) → placeholder block สี + ชัดขึ้น + opacity 95%
แรร์   (Lv3) → placeholder block สี + ชัดสุด + มี golden glow effect
```

*(เมื่อมีรูปจริง ให้ใช้รูปหินแทน placeholder block โดยเปลี่ยนที่ RockPlaceholder.jsx)*

---

### 4. RockDetailPage `/rock/:slug`

**วัตถุประสงค์:** แสดงข้อมูลหินชนิดนั้น + 3 เกมให้เลือกเล่น

**Layout:**
```
┌──────────────────────────────────────────────────────────┐
│ ← กลับ          หินพัมมิซ (Pumice)                       │
├─────────────────┬────────────────────────────────────────┤
│                 │  เกม 1: สำรวจหิน          ★★☆  [เล่น] │
│  [Rock Image    │  ─────────────────────────────────     │
│   Placeholder   │  เกม 2: จำลักษณะ          ★☆☆  [เล่น] │
│   colored block]│  ─────────────────────────────────     │
│                 │  เกม 3: ทดสอบและใช้งาน    🔒 (ล็อก)   │
│  การ์ด: ธรรมดา  │                                        │
│  ●○○            │  💡 ผ่านเกม 2 ก่อนเพื่อปลดล็อกเกม 3   │
└─────────────────┴────────────────────────────────────────┘
```

**Logic การล็อก/ปลดล็อกเกม:**
- เกม 1: เล่นได้เลยเสมอ
- เกม 2: ต้องผ่านเกม 1 ≥ 1 ดาว
- เกม 3: ต้องผ่านเกม 2 ≥ 1 ดาว

**การแสดงดาว:** แสดงดาวสูงสุดที่เคยได้ในแต่ละเกม (best score)

---

### 5. GamePage `/rock/:slug/game/:gameNumber`

Wrapper page ที่โหลด component เกมตาม gameNumber (1, 2, 3)
- มี Navbar แสดง: ชื่อหิน, ชื่อเกม, ปุ่มออก (→ confirm popup)
- โหลด `Game1Explorer`, `Game2Memory`, หรือ `Game3Test`

---

### 6. MysteryGamePage `/mystery`

เกมพิเศษหินลึกลับ (ปลดล็อกเมื่อทุกหินได้การ์ด แรร์)
- โหลด `MysteryGame` component
- เมื่อจบได้ 3★ → เรียก `POST /api/cards/mystery` → แสดง popup รับการ์ดใบที่ 6

---

### 7. ResultPage (Component / Popup หลังจบเกม)

```
┌──────────────────────────────────┐
│   🎉  จบแล้ว! เยี่ยมมาก!        │
│                                  │
│      ★ ★ ☆   (2 ดาว)            │
│                                  │
│   ตอบถูก 4/5 ข้อ                 │
│                                  │
│  [การ์ดอัพเกรด! ธรรมดา → สำรวจ] │
│  (แสดงเมื่อได้การ์ดระดับใหม่)   │
│                                  │
│  [เล่นอีกครั้ง]  [กลับหน้าหิน]  │
└──────────────────────────────────┘
```

---

## 🎮 Mini-Games รายละเอียด

---

### GAME 1 — สำรวจหิน (Rock Explorer)
**ทักษะ:** สังเกตลักษณะภายนอก 4 ด้าน
**เงื่อนไขการ์ด:** ผ่าน ≥1★ → ได้การ์ดระดับ ธรรมดา

**Layout (iPad Landscape):**
```
┌──────────────────────────────────────────────────────────┐
│ ← ออก    สำรวจหินพัมมิซ         เวลา: ∞   คะแนน: 0/4   │
├───────────────────────┬──────────────────────────────────┤
│                       │  ❓ สีของหิน                      │
│  ┌─────────────────┐  │     ○ เทาเข้ม                    │
│  │                 │  │     ○ น้ำตาล                     │
│  │  Rock Image     │  │     ○ ขาว                        │
│  │  Placeholder    │  │     ○ ดำ                         │
│  │  (colored block │  │  ─────────────────────────       │
│  │   200×200)      │  │  ❓ ลวดลายของหิน                  │
│  │     🔍          │  │     ○ เรียงเป็นชั้น               │
│  │  (แว่นขยาย     │  │     ○ เรียงไม่เป็นชั้น            │
│  │   ลากได้)       │  │  ─────────────────────────       │
│  └─────────────────┘  │  ❓ เนื้อหิน                      │
│                       │     ○ หยาบ                       │
│  ลากแว่นขยายเพื่อดู  │     ○ ละเอียด                    │
│  รายละเอียดหิน!       │  ─────────────────────────       │
│                       │  ❓ ความแข็ง                      │
│                       │     ○ แข็ง (ไม่เป็นรอย)          │
│                       │     ○ อ่อน (เป็นรอย)             │
│                       │                                  │
│                       │         [ยืนยันคำตอบ]            │
└───────────────────────┴──────────────────────────────────┘
```

**Interaction:**
- ด้านซ้าย: แสดง Rock Placeholder + แว่นขยาย icon ที่ **drag ได้** (touch drag)
- เมื่อลากแว่นไปชนจุดต่าง ๆ บนหิน → tooltip/highlight แสดงรายละเอียด (เช่น "จุดนี้มีรูพรุน!")
- ด้านขวา: 4 คำถาม multiple choice แบบ radio button ขนาดใหญ่
- ปุ่มยืนยัน → คำนวณดาว → แสดง Result popup

**เกณฑ์ดาว:**
- 3★ = ถูก 4/4 ข้อ
- 2★ = ถูก 3/4 ข้อ
- 1★ = ถูก 1-2/4 ข้อ
- 0  = ถูก 0 ข้อ (เล่นใหม่ได้)

---

### GAME 2 — จำลักษณะ (Rock Memory Quiz)
**ทักษะ:** จำคุณสมบัติของหินโดยไม่มีรูปช่วย
**เงื่อนไขการ์ด:** ผ่าน ≥1★ → ได้การ์ดระดับ สำรวจ

**Layout:**
```
┌──────────────────────────────────────────────────────────┐
│ ← ออก    จำลักษณะ: หินพัมมิซ      ข้อ 3/6   ⏱ 00:15    │
├──────────────────────────────────────────────────────────┤
│                                                          │
│    ● ● ● ○ ○ ○   (progress dots)                        │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │                                                  │   │
│  │    หินพัมมิซ มีเนื้อหินแบบใด?                    │   │
│  │                                                  │   │
│  │   ┌──────────┐  ┌──────────┐                    │   │
│  │   │  หยาบ    │  │  ละเอียด │                    │   │
│  │   │ (rough)  │  │ (smooth) │                    │   │
│  │   └──────────┘  └──────────┘                    │   │
│  │                                                  │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

**รายละเอียด:**
- 6 ข้อ ถามสลับ 4 คุณสมบัติ (สี, ลวดลาย, เนื้อหิน, ความแข็ง)
- **ไม่มีรูปหินให้ดู** — ต้องจำจากที่เล่นเกม 1 มา
- แต่ละข้อมีเวลา 20 วินาที (progress bar ลดลง)
- 4 ตัวเลือก ปุ่มขนาดใหญ่ (touch-friendly)
- ตอบแล้วแสดง feedback ทันที (เขียว = ถูก, แดง = ผิด)

**เกณฑ์ดาว:**
- 3★ = ถูก ≥5/6 ข้อ + ทันเวลาทุกข้อ
- 2★ = ถูก 4/6 ข้อ หรือเกินเวลาบ้าง
- 1★ = ถูก 2-3/6 ข้อ

---

### GAME 3 — ทดสอบและใช้งาน (Rock Test & Uses)
**ทักษะ:** ทดสอบความแข็งและรู้จักประโยชน์หิน (ครอบคลุม กิจกรรม 7.2 ในหนังสือ)
**เงื่อนไขการ์ด:** ผ่าน ≥1★ + best stars รวม ≥7 จาก 3 เกม → ได้การ์ดระดับ แรร์

**Layout (2 ส่วน):**

**ส่วน A — ทดสอบความแข็ง:**
```
┌──────────────────────────────────────────────────────────┐
│                ตอน 1: ขูดเหรียญ                          │
│                                                          │
│   [รูปหิน placeholder]   [รูปเหรียญ 1 บาท placeholder]  │
│                                                          │
│   ลากเหรียญมาขูดบนหิน แล้วดูผลลัพธ์!                     │
│                                                          │
│   ← ลาก [🪙] มาวางที่นี่ →   [ Rock Block ]             │
│                                                          │
│   ผลลัพธ์: [________________] (แสดงหลังลาก)              │
│   หินนี้ความแข็ง: ○ แข็ง  ○ อ่อน                        │
│                                                          │
│                              [ไปตอน 2 →]                │
└──────────────────────────────────────────────────────────┘
```

**Drag & Drop ส่วน A:**
- Draggable: เหรียญ (coin placeholder)
- Drop zone: บนรูปหิน
- เมื่อ drop สำเร็จ → แสดง animation "เป็นรอย" หรือ "ไม่เป็นรอย"
- จากนั้นให้เลือก: หินนี้แข็งหรืออ่อน

**ส่วน B — จับคู่ประโยชน์ (Drag & Drop):**
```
┌──────────────────────────────────────────────────────────┐
│                ตอน 2: หินนี้ใช้ทำอะไรได้?               │
│                                                          │
│  ลากหินไปวางในช่องประโยชน์ที่ตรงกัน                      │
│                                                          │
│  [🪨 หินพัมมิซ]    →→→    ┌────────┐ ┌────────┐         │
│                           │ 🏠 สร้าง│ │💎เครื่อง│         │
│                           │  บ้าน  │ │ ประดับ │         │
│                           └────────┘ └────────┘         │
│                           ┌────────┐ ┌────────┐         │
│                           │🪟กระจก │ │🛤️ทางเดิน│         │
│                           └────────┘ └────────┘         │
│                                                          │
│                              [ตรวจคำตอบ]                │
└──────────────────────────────────────────────────────────┘
```

**Drag & Drop ส่วน B:**
- Draggable: rock image/block
- Drop zone: 4 ช่องประโยชน์
- หิน 1 ก้อนสามารถเลือกได้ 1 ประโยชน์ (ประโยชน์หลัก)
- ผิด → กระเด้งกลับ, ถูก → lock เข้าช่อง + แสดงเครื่องหมายถูก

**เกณฑ์ดาว Game 3:**
- 3★ = ทั้งสองตอนถูกต้องครั้งแรก ไม่ผิดเลย
- 2★ = ผิด 1-2 ครั้งรวม
- 1★ = ผิด 3+ ครั้ง แต่ตอบถูกสุดท้าย

---

### MYSTERY GAME — หินลึกลับ
**ปลดล็อก:** ทุกหินทั้ง 5 ได้การ์ดระดับ แรร์ (Lv3)
**รางวัล:** การ์ดใบที่ 6 (ลึกลับ/Legendary)

**Layout:**
```
┌──────────────────────────────────────────────────────────┐
│              🔮 หินลึกลับ — ทดสอบความเชี่ยวชาญ          │
├──────────────────────────────────────────────────────────┤
│  รอบที่ 1/3 — จำแนกหิน                                   │
│                                                          │
│  [Rock block A]  [Rock block B]  [Rock block C]          │
│                                                          │
│  ลากหินไปวางในช่องที่มีชื่อหินตรงกัน                     │
│                                                          │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐                  │
│  │หินพัมมิซ│  │หินดินดาน│  │ หินอ่อน │                  │
│  └─────────┘  └─────────┘  └─────────┘                  │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

**โครงสร้างเกม (3 รอบ):**
1. **รอบ 1:** ลาก Rock blocks จับคู่ชื่อหิน (drag & drop)
2. **รอบ 2:** ถามคุณสมบัติแบบ multiple choice แบบเร็ว (ทุกหิน 2 ข้อต่อก้อน = 10 ข้อ)
3. **รอบ 3:** ทดสอบความแข็ง + เรียงลำดับจากอ่อนสุดไปแข็งสุด (drag to sort)

---

## 🎴 ระบบการ์ด (Card System)

### ระดับการ์ด 4 ระดับ
```
0 = ว่างเปล่า   → ช่องว่าง (outline เท่านั้น)
1 = ธรรมดา     → Rock block สี + blur มาก + ชื่อหิน
2 = สำรวจ      → Rock block สี + blur น้อยลง + สี/ลวดลาย/เนื้อ
3 = แรร์        → Rock block สี + ชัดสุด + golden border + ข้อมูลครบ
4 = ลึกลับ     → Special card แสดงหินทั้ง 5 รวมกัน (ใบที่ 6)
```

### การอัพเกรดการ์ดอัตโนมัติ
หลังจบแต่ละเกม backend ตรวจสอบเงื่อนไขและอัพเกรดการ์ด:
```
ผ่านเกม 1 (≥1★)                    → card_level 0 → 1 (ธรรมดา)
ผ่านเกม 2 (≥1★)                    → card_level 1 → 2 (สำรวจ)
ผ่านเกม 3 (≥1★) + total stars ≥7   → card_level 2 → 3 (แรร์)
ทุกหิน Lv3 + mystery game ≥3★      → mystery card = 4 (ลึกลับ)
```

### Visual ของ Rock Placeholder ตามระดับการ์ด
ใช้ CSS filter แทนรูปจริงในตอนนี้:
```css
/* ระดับ 0 (ว่าง) */
.rock-placeholder.level-0 { 
  background: #e0e0e0; 
  filter: blur(6px) grayscale(1); 
  opacity: 0.4; 
}

/* ระดับ 1 (ธรรมดา) */
.rock-placeholder.level-1 { 
  background: var(--rock-color); /* hex จาก DB */
  filter: blur(4px) grayscale(0.7); 
  opacity: 0.7; 
}

/* ระดับ 2 (สำรวจ) */
.rock-placeholder.level-2 { 
  background: var(--rock-color); 
  filter: blur(2px) grayscale(0.3); 
  opacity: 0.9; 
}

/* ระดับ 3 (แรร์) */
.rock-placeholder.level-3 { 
  background: var(--rock-color); 
  filter: none; 
  opacity: 1;
  box-shadow: 0 0 12px 4px gold; 
}
```
*(เมื่อมีรูปจริง แค่เปลี่ยน background เป็น `background-image: url(...)` ที่ RockPlaceholder.jsx)*

---

## 🎒 Pocket Card Modal

**ปุ่มเปิด:** อยู่บน Navbar ทุกหน้า (icon กระเป๋า)

**Layout:**
```
┌──────────────────────────────────────────────────────────┐
│  🎒 กระเป๋าหินของ น้องหิน                       [✕ ปิด]  │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────┐  ┌────────┐  ┌────────┐                     │
│  │ 🪨     │  │ 🪨     │  │        │                     │
│  │ พัมมิซ │  │ดินดาน  │  │ หินอ่อน│                     │
│  │  แรร์  │  │ สำรวจ  │  │  ว่าง  │                     │
│  └────────┘  └────────┘  └────────┘                     │
│                                                          │
│  ┌────────┐  ┌────────┐  ┌────────┐                     │
│  │        │  │        │  │  🔒    │                     │
│  │  กรวด  │  │ แกรนิต │  │  ???   │                     │
│  │  ว่าง  │  │  ว่าง  │  │  ล็อก  │                     │
│  └────────┘  └────────┘  └────────┘                     │
│                                                          │
│  สะสมได้แล้ว: 2/6 การ์ด  ████░░░░░░░░                   │
└──────────────────────────────────────────────────────────┘
```

**การ์ดแต่ละช่อง:**
- ช่อง 1-5: แสดงชื่อหินและระดับการ์ดเสมอ (แต่รูปขึ้นกับระดับ)
- ช่อง 6: แสดง 🔒 และ "???" เสมอจนกว่าจะ unlock
- แตะการ์ดที่มีอยู่ (Lv≥1) → เปิด Card Detail popup

**Card Detail Popup:**
```
┌───────────────────────────────────┐
│  หินพัมมิซ  ⭐ แรร์      [✕]     │
├───────────────────────────────────┤
│                                   │
│  ┌──────────────────────────┐     │
│  │  Rock Placeholder        │     │
│  │  (ชัดหรือขุ่นตามระดับ)   │     │
│  └──────────────────────────┘     │
│                                   │
│  ชื่อภาษาอังกฤษ : Pumice          │
│  สี             : เทาเข้ม         │
│  ลวดลาย         : ไม่เป็นชั้น     │
│  เนื้อหิน        : หยาบ มีรูพรุน  │
│  ความแข็ง        : อ่อน           │
│  ประโยชน์        : ขัดผิว, กรองน้ำ│
│                                   │
│  (ข้อมูล fun fact / แหล่งในไทย    │
│   แสดงเฉพาะระดับ แรร์ขึ้นไป)      │
│                                   │
└───────────────────────────────────┘
```

---

## 🔔 Popups / Modals ทั้งหมด

| Popup | เมื่อไหร่แสดง | เนื้อหา |
|-------|--------------|---------|
| ยืนยันตัวตน | หลังกรอก student_id บน Login | แสดงชื่อ ถามยืนยัน |
| ออกจากเกม | กดปุ่มออกระหว่างเล่น | "แน่ใจหรือ? ความก้าวหน้าจะหาย" |
| ผลการเล่น | จบเกมทุกครั้ง | ดาว + คะแนน + card upgrade info |
| Card Upgrade | เมื่อระดับการ์ดเพิ่มขึ้น | อนิเมชัน + ระดับใหม่ |
| Mystery Unlock | เมื่อทุกหินได้ Rare | "หินลึกลับปรากฏขึ้น!" + ปุ่มเล่น |
| Mystery Card Reward | จบ Mystery Game ≥3★ | การ์ดใบที่ 6 ปรากฏพร้อม animation |
| Pocket Card | กดปุ่มกระเป๋า | 6 ช่องการ์ด |
| Card Detail | แตะการ์ดใน Pocket | รายละเอียดการ์ด |

---

## 🐳 Docker Setup

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    container_name: rockquest_mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: rockquest_db
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./mysql/init.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  mysql_data:
```

**.env (docker):**
```
MYSQL_ROOT_PASSWORD=rockquest_root
MYSQL_USER=rockquest_user
MYSQL_PASSWORD=rockquest_pass
```

**backend .env:**
```
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=rockquest_user
DB_PASSWORD=rockquest_pass
DB_NAME=rockquest_db
FRONTEND_URL=http://localhost:5173
```

---

## 🚀 Phases การพัฒนา

### Phase 1 — Foundation (MVP)
**เป้าหมาย:** ระบบทำงานได้ครบวงจร ยังไม่มีรูปจริง

- [ ] Docker + MySQL setup + init.sql + seed data
- [ ] Backend: Express server + routes + controllers + DB connection
- [ ] Frontend: Vite + Bootstrap setup + axios config
- [ ] LoginPage + RegisterPage (ใช้ student_id เท่านั้น)
- [ ] HomePage: แสดง 5 หิน + Pocket Card button (placeholder blocks)
- [ ] RockDetailPage: แสดง 3 เกม + lock/unlock logic
- [ ] Game 1 (สำรวจหิน): drag magnifier + 4 questions
- [ ] ResultPage: แสดงดาว + card upgrade notification
- [ ] Pocket Card Modal: 6 ช่อง + Card Detail popup
- [ ] Card upgrade logic (backend auto-upgrade)

### Phase 2 — Games Complete
- [ ] Game 2 (จำลักษณะ): quiz + timer
- [ ] Game 3 (ทดสอบ): drag coin + drag to match uses
- [ ] Mystery Game: 3 rounds
- [ ] Mystery Card unlock + reward popup
- [ ] Progress tracking ครบทุก game

### Phase 3 — Polish
- [ ] ใส่รูปหินจริง (แทน placeholder blocks)
- [ ] Animations และ transitions
- [ ] Sound effects (optional)
- [ ] Responsive tuning สำหรับ iPad sizes ต่าง ๆ
- [ ] Error handling + loading states

---

## 📝 หมายเหตุสำคัญสำหรับ Claude Code

### เรื่อง Placeholder Images
**ตอนนี้ยังไม่มีรูปหินจริง** ให้ทำดังนี้:
1. สร้าง component `RockPlaceholder.jsx` รับ props: `rockColor` (hex), `cardLevel` (0-4), `width`, `height`
2. แสดงเป็น `<div>` สี่เหลี่ยมมุมมน มีสีตาม `rockColor`
3. ใช้ CSS filter ตาม `cardLevel` (ดู visual states ด้านบน)
4. ออกแบบให้เปลี่ยนเป็นรูปจริงได้ง่ายในอนาคต โดยแค่เพิ่ม `imageSrc` prop

### เรื่อง Drag & Drop
ใช้ `@dnd-kit/core` + `@dnd-kit/sortable` เพราะรองรับ touch events บน iPad ได้ดีกว่า react-dnd

### เรื่อง Full Screen iPad
- เพิ่ม meta tag: `<meta name="apple-mobile-web-app-capable" content="yes">`
- CSS: `html, body { height: 100%; overflow: hidden; }`
- Layout หลักใช้ `height: 100vh` และ flexbox

### เรื่อง State Management
ใช้ React Context (`AppContext`) เก็บ:
```js
{
  student: { id, studentId, name },
  rockProgress: { [rockSlug]: { game1Stars, game2Stars, game3Stars, cardLevel } },
  cards: [ { rockSlug, cardLevel, ... } ]
}
```

### เรื่อง API Error Handling
ทุก API call ต้องมี error handling ที่แสดง user-friendly message ภาษาไทย

---

## 📐 Design Guidelines

- **Primary font:** Sarabun หรือ Noto Sans Thai (Google Fonts)
- **Color scheme:** สีพาสเทลนุ่ม เหมาะกับเด็ก (ไม่ใช้สีฉูดฉาด)
- **ขนาดตัวอักษรขั้นต่ำ:** 16px สำหรับ body text
- **ปุ่มทุกปุ่ม:** border-radius ≥ 12px, padding ≥ 12px, font-size ≥ 18px
- **ไม่มี hover-only interactions** (ต้องใช้งานได้ด้วย touch)
- **Feedback ทันที** ทุก interaction ต้องมี visual/audio feedback

---

*สร้างโดย: RockQuest Development Team*
*อ้างอิง: หนังสือเรียนรายวิชาพื้นฐานวิทยาศาสตร์และเทคโนโลยี ชั้นประถมศึกษาปีที่ 1 (พว.) หน่วยการเรียนรู้ที่ 7 หินในธรรมชาติ*
