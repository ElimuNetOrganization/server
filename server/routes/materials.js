const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('../db');
const { requireAuth, requireTeacher } = require('../middleware/auth');

const router = express.Router();

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir
});

router.get('/', (req, res) => {
  const baseUrl = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;
  const rows = db.prepare('SELECT * FROM materials ORDER BY created_at DESC').all();
  const materials = rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    classLevel: row.class_level,
    subject: row.subject,
    topic: row.topic,
    createdBy: row.created_by,
    fileUrl: row.file_path ? `${baseUrl}/uploads/${row.file_path}` : null
  }));
  res.json({ materials });
});

router.post('/', requireAuth, requireTeacher, upload.single('attachment'), (req, res) => {
  const { title, description, type, classLevel, subject, topic } = req.body;
  const baseUrl = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;

  if (!title || !type) {
    return res.status(400).json({ error: 'Title and type are required.' });
  }

  const allowedTypes = ['notes', 'books', 'papers', 'schemes', 'videos', 'quizzes'];
  if (!allowedTypes.includes(type)) {
    return res.status(400).json({ error: 'Invalid material type.' });
  }

  const stmt = db.prepare(`
    INSERT INTO materials (title, description, type, class_level, subject, topic, created_by, file_path)
    VALUES (@title, @description, @type, @class_level, @subject, @topic, @created_by, @file_path)
  `);

  const info = stmt.run({
    title,
    description: description || '',
    type,
    class_level: classLevel || null,
    subject: subject || null,
    topic: topic || null,
    created_by: req.user.id,
    file_path: req.file ? req.file.filename : null
  });

  const row = db.prepare('SELECT * FROM materials WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({
    material: {
      id: row.id,
      title: row.title,
      description: row.description,
      type: row.type,
      classLevel: row.class_level,
      subject: row.subject,
      topic: row.topic,
      createdBy: row.created_by,
      fileUrl: row.file_path ? `${baseUrl}/uploads/${row.file_path}` : null
    }
  });
});

module.exports = router;
