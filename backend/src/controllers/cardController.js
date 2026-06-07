const pool = require('../models/db');

async function getStudentCards(req, res, next) {
  try {
    const { studentId } = req.params;

    const [rocks] = await pool.query(
      `SELECT id, slug, name_th, name_en, image_placeholder,
              color_desc, pattern_desc, texture_desc, hardness_desc,
              uses_desc, fun_fact, source_thailand
       FROM rock_types ORDER BY display_order`
    );

    const [cardRows] = await pool.query(
      'SELECT rock_type_id, card_level FROM student_cards WHERE student_id = ?',
      [studentId]
    );

    const cardMap = {};
    for (const c of cardRows) cardMap[c.rock_type_id] = c.card_level;

    // Build 6 slots: 5 rocks + mystery
    const cards = rocks.map((r) => ({
      rockTypeId: r.id,
      slug: r.slug,
      name_th: r.name_th,
      name_en: r.name_en,
      image_placeholder: r.image_placeholder,
      color_desc: r.color_desc,
      pattern_desc: r.pattern_desc,
      texture_desc: r.texture_desc,
      hardness_desc: r.hardness_desc,
      uses_desc: r.uses_desc,
      fun_fact: r.fun_fact,
      source_thailand: r.source_thailand,
      card_level: cardMap[r.id] || 0,
    }));

    // Mystery card (slot 6)
    const mysteryCard = cardRows.find((c) => c.rock_type_id === null);
    cards.push({
      rockTypeId: null,
      slug: 'mystery',
      name_th: 'หินลาบราดอไรต์',
      name_en: 'Labradorite',
      image_placeholder: '#2d3748',
      color_desc: 'เทาเข้มถึงดำ เมื่อส่องแสงจะเห็นสีรุ้ง น้ำเงิน เขียว ทอง ม่วง',
      pattern_desc: 'ลวดลายแบบแผ่นบางๆ ซ้อนกัน ทำให้เกิดปรากฏการณ์สีรุ้ง',
      texture_desc: 'เนื้อละเอียด เรียบ มันวาวแบบแก้ว',
      hardness_desc: 'แข็ง ไม่เป็นรอยเมื่อขูดด้วยเหรียญ',
      uses_desc: 'เครื่องประดับ, วัสดุตกแต่งหรูหรา, พื้นหินในอาคาร',
      fun_fact: 'หินลาบราดอไรต์มีปรากฏการณ์พิเศษที่เรียกว่า "Labradorescence" เมื่อส่องแสงจะเห็นสีรุ้งระยิบระยับ เหมือนมีแสงวิเศษซ่อนอยู่ภายใน!',
      source_thailand: 'พบที่มาดากัสการ์, แคนาดา (Labrador), ฟินแลนด์',
      card_level: mysteryCard ? mysteryCard.card_level : 0,
    });

    res.json({ success: true, cards });
  } catch (err) {
    next(err);
  }
}

async function unlockMysteryCard(req, res, next) {
  try {
    const { studentId } = req.body;

    // Check all 5 rocks are Rare (level 3)
    const [rocks] = await pool.query('SELECT id FROM rock_types');
    const [cards] = await pool.query(
      'SELECT rock_type_id, card_level FROM student_cards WHERE student_id = ? AND rock_type_id IS NOT NULL',
      [studentId]
    );

    const cardMap = {};
    for (const c of cards) cardMap[c.rock_type_id] = c.card_level;

    const allRare = rocks.every((r) => (cardMap[r.id] || 0) >= 3);
    if (!allRare) {
      return res.status(400).json({ success: false, message: 'ต้องได้การ์ดแรร์ครบทุกหินก่อน' });
    }

    // Upsert mystery card
    const [existing] = await pool.query(
      'SELECT id FROM student_cards WHERE student_id = ? AND rock_type_id IS NULL',
      [studentId]
    );

    if (existing.length === 0) {
      await pool.query(
        'INSERT INTO student_cards (student_id, rock_type_id, card_level) VALUES (?, NULL, 4)',
        [studentId]
      );
    } else {
      await pool.query(
        'UPDATE student_cards SET card_level = 4 WHERE student_id = ? AND rock_type_id IS NULL',
        [studentId]
      );
    }

    res.json({ success: true, message: 'ได้รับการ์ดหินลึกลับแล้ว!' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStudentCards, unlockMysteryCard };
