CREATE DATABASE IF NOT EXISTS rockquest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rockquest_db;

CREATE TABLE students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(20) NOT NULL UNIQUE,
  name        VARCHAR(100) NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE rock_types (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  slug                VARCHAR(50) NOT NULL UNIQUE,
  name_th             VARCHAR(100) NOT NULL,
  name_en             VARCHAR(100) NOT NULL,
  color_desc          VARCHAR(100),
  pattern_desc        VARCHAR(100),
  texture_desc        VARCHAR(100),
  hardness_desc       VARCHAR(100),
  uses_desc           TEXT,
  fun_fact            TEXT,
  source_thailand     VARCHAR(200),
  display_order       INT DEFAULT 0,
  image_placeholder   VARCHAR(20)
);

CREATE TABLE game_sessions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  rock_type_id  INT NOT NULL,
  game_number   TINYINT NOT NULL,
  stars         TINYINT NOT NULL DEFAULT 0,
  score         INT DEFAULT 0,
  completed_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (rock_type_id) REFERENCES rock_types(id)
);

CREATE TABLE student_cards (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  rock_type_id  INT,
  card_level    TINYINT NOT NULL DEFAULT 0,
  obtained_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_student_rock (student_id, rock_type_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (rock_type_id) REFERENCES rock_types(id)
);

INSERT INTO rock_types (slug, name_th, name_en, color_desc, pattern_desc, texture_desc, hardness_desc, uses_desc, fun_fact, source_thailand, display_order, image_placeholder) VALUES
('pumice',  'หินพัมมิซ',  'Pumice',  'สีเทาเข้ม',              'ลวดลายไม่เป็นชั้น',              'เนื้อหยาบ มีรูพรุน',         'อ่อน (เป็นรอยเมื่อขูดด้วยเหรียญ)',      'ใช้ขัดผิว, กรองน้ำ',                         'เกิดจากลาวาภูเขาไฟที่เย็นตัวอย่างรวดเร็ว',      'พบที่จังหวัดกาญจนบุรี',                    1, '#7a7a7a'),
('shale',   'หินดินดาน',  'Shale',   'สีน้ำตาลเข้ม',           'ลวดลายไม่เป็นชั้น',              'เนื้อละเอียด',               'อ่อน (เป็นรอยเมื่อขูดด้วยเหรียญ)',      'ใช้ทำอิฐ, เซรามิก',                           'เกิดจากตะกอนดินเหนียวทับถม',                    'พบทั่วทุกภาคของไทย',                       2, '#8B6914'),
('marble',  'หินอ่อน',    'Marble',  'สีเทาอ่อน',              'ลวดลายเรียงเป็นชั้น (มองไม่ชัด)', 'เนื้อละเอียด',               'แข็ง (ไม่เป็นรอยเมื่อขูดด้วยเหรียญ)',   'ใช้สร้างอาคาร, ประติมากรรม, พื้น',           'หินอ่อนคือหินปูนที่ผ่านความร้อนและแรงดัน',       'พบที่จังหวัดสระบุรี, กาญจนบุรี',           3, '#C0C0C0'),
('gravel',  'กรวด',       'Gravel',  'สีผสม (เทา/น้ำตาล)',     'ลวดลายผสม',                      'เนื้อหยาบ ก้อนกลมมน',        'ปานกลาง',                                'ใช้ถมพื้น, ทำทางเดิน, ก่อสร้าง',               'กรวดเกิดจากการสึกกร่อนของหินโดยน้ำ',            'พบตามแม่น้ำทั่วประเทศ',                    4, '#A09070'),
('granite', 'หินแกรนิต',  'Granite', 'สีเทาอมชมพู มีจุดแร่หลายสี', 'ลวดลายแบบจุดและผลึก',          'เนื้อหยาบ',                  'แข็งมาก (ไม่เป็นรอยเมื่อขูดด้วยเหรียญ)', 'ใช้ทำเคาน์เตอร์, พื้น, อาคาร',                 'หินแกรนิตเป็นหินอัคนีที่แข็งที่สุดชนิดหนึ่ง',  'พบที่เกาะสมุย, กาญจนบุรี',                5, '#C8A898');
