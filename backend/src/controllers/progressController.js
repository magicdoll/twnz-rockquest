const pool = require('../models/db');

async function getStudentProgress(req, res, next) {
  try {
    const { studentId } = req.params;
    const [rows] = await pool.query(
      `SELECT gs.game_number, gs.stars, gs.score, rt.slug as rock_slug
       FROM game_sessions gs
       JOIN rock_types rt ON gs.rock_type_id = rt.id
       WHERE gs.student_id = ?`,
      [studentId]
    );

    // Group by rock slug, keep best stars per game
    const progress = {};
    for (const row of rows) {
      if (!progress[row.rock_slug]) {
        progress[row.rock_slug] = { game1Stars: 0, game2Stars: 0, game3Stars: 0 };
      }
      const key = `game${row.game_number}Stars`;
      if (row.stars > (progress[row.rock_slug][key] || 0)) {
        progress[row.rock_slug][key] = row.stars;
      }
    }

    res.json({ success: true, progress });
  } catch (err) {
    next(err);
  }
}

async function getRockProgress(req, res, next) {
  try {
    const { studentId, rockSlug } = req.params;
    const [rockRows] = await pool.query(
      'SELECT id FROM rock_types WHERE slug = ?',
      [rockSlug]
    );
    if (rockRows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบหินชนิดนี้' });
    }
    const rockTypeId = rockRows[0].id;

    const [rows] = await pool.query(
      `SELECT game_number, MAX(stars) as best_stars
       FROM game_sessions
       WHERE student_id = ? AND rock_type_id = ?
       GROUP BY game_number`,
      [studentId, rockTypeId]
    );

    const progress = { game1Stars: 0, game2Stars: 0, game3Stars: 0 };
    for (const row of rows) {
      progress[`game${row.game_number}Stars`] = row.best_stars;
    }

    res.json({ success: true, progress });
  } catch (err) {
    next(err);
  }
}

async function saveProgress(req, res, next) {
  try {
    const { studentId, rockSlug, gameNumber, stars, score } = req.body;
    if (!studentId || !rockSlug || !gameNumber) {
      return res.status(400).json({ success: false, message: 'ข้อมูลไม่ครบถ้วน' });
    }

    const [rockRows] = await pool.query(
      'SELECT id FROM rock_types WHERE slug = ?',
      [rockSlug]
    );
    if (rockRows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบหินชนิดนี้' });
    }
    const rockTypeId = rockRows[0].id;

    await pool.query(
      'INSERT INTO game_sessions (student_id, rock_type_id, game_number, stars, score) VALUES (?, ?, ?, ?, ?)',
      [studentId, rockTypeId, gameNumber, stars || 0, score || 0]
    );

    // Check and upgrade card
    const cardUpgrade = await checkAndUpgradeCard(studentId, rockTypeId, rockSlug, studentId);

    res.json({ success: true, cardUpgrade });
  } catch (err) {
    next(err);
  }
}

async function checkAndUpgradeCard(studentId, rockTypeId, rockSlug, dbStudentId) {
  // Get best stars per game for this student+rock
  const [sessions] = await pool.query(
    `SELECT game_number, MAX(stars) as best_stars
     FROM game_sessions
     WHERE student_id = ? AND rock_type_id = ?
     GROUP BY game_number`,
    [studentId, rockTypeId]
  );

  const stars = { 1: 0, 2: 0, 3: 0 };
  for (const s of sessions) stars[s.game_number] = s.best_stars;
  const totalStars = stars[1] + stars[2] + stars[3];

  // Determine target card level
  const hasMax = (stars[1] === 3 || stars[2] === 3 || stars[3] === 3);
  let targetLevel = 0;
  if (totalStars >= 9)               targetLevel = 3;
  else if (totalStars >= 6 && hasMax) targetLevel = 2;
  else if (totalStars >= 1)           targetLevel = 1;

  if (targetLevel === 0) return null;

  // Get current card level
  const [cardRows] = await pool.query(
    'SELECT id, card_level FROM student_cards WHERE student_id = ? AND rock_type_id = ?',
    [studentId, rockTypeId]
  );

  if (cardRows.length === 0) {
    await pool.query(
      'INSERT INTO student_cards (student_id, rock_type_id, card_level) VALUES (?, ?, ?)',
      [studentId, rockTypeId, targetLevel]
    );
    return { upgraded: true, oldLevel: 0, newLevel: targetLevel };
  }

  const currentLevel = cardRows[0].card_level;
  if (targetLevel > currentLevel) {
    await pool.query(
      'UPDATE student_cards SET card_level = ? WHERE id = ?',
      [targetLevel, cardRows[0].id]
    );
    return { upgraded: true, oldLevel: currentLevel, newLevel: targetLevel };
  }

  return { upgraded: false, currentLevel };
}

module.exports = { getStudentProgress, getRockProgress, saveProgress };
