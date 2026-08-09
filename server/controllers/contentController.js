const db = require('../config/db');

const contentController = {
  // --- ARTICLES ---
  getArticles: (req, res) => {
    db.all("SELECT * FROM articles ORDER BY created_at DESC", (err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    });
  },
  getArticleById: (req, res) => {
    db.get("SELECT * FROM articles WHERE id = ?", [req.params.id], (err, row) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      if (!row) return res.status(404).json({ success: false, error: "Bài viết không tồn tại" });
      res.json(row);
    });
  },
  createArticle: (req, res) => {
    const { title, thumbnail, content, summary, is_featured } = req.body;
    db.run(
      "INSERT INTO articles (title, thumbnail, content, summary, is_featured) VALUES (?, ?, ?, ?, ?)",
      [title, thumbnail, content, summary || '', is_featured ? 1 : 0],
      function (err) {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: true, id: this.lastID });
      }
    );
  },
  updateArticle: (req, res) => {
    const { title, thumbnail, content, summary, is_featured } = req.body;
    db.run(
      "UPDATE articles SET title = ?, thumbnail = ?, content = ?, summary = ?, is_featured = ? WHERE id = ?",
      [title, thumbnail, content, summary || '', is_featured ? 1 : 0, req.params.id],
      (err) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: true });
      }
    );
  },
  deleteArticle: (req, res) => {
    db.run("DELETE FROM articles WHERE id = ?", [req.params.id], (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  },

  // --- PROJECTS ---
  getProjects: (req, res) => {
    db.all("SELECT * FROM projects ORDER BY created_at DESC", (err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    });
  },
  getProjectById: (req, res) => {
    db.get("SELECT * FROM projects WHERE id = ?", [req.params.id], (err, row) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      if (!row) return res.status(404).json({ success: false, error: "Công trình không tồn tại" });
      res.json(row);
    });
  },
  createProject: (req, res) => {
    const { name, location, image, description, is_featured } = req.body;
    db.run("INSERT INTO projects (name, location, image, description, is_featured) VALUES (?, ?, ?, ?, ?)", [name, location, image, description, is_featured ? 1 : 0], function(err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, id: this.lastID });
    });
  },
  updateProject: (req, res) => {
    const { name, location, image, description, is_featured } = req.body;
    db.run("UPDATE projects SET name = ?, location = ?, image = ?, description = ?, is_featured = ? WHERE id = ?", [name, location, image, description, is_featured ? 1 : 0, req.params.id], (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  },
  deleteProject: (req, res) => {
    db.run("DELETE FROM projects WHERE id = ?", [req.params.id], (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  },

  // --- CONTACTS ---
  getContacts: (req, res) => {
    db.all("SELECT * FROM contacts ORDER BY created_at DESC", (err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    });
  },
  createContact: (req, res) => {
    const { name, phone, message } = req.body;
    db.run("INSERT INTO contacts (name, phone, message) VALUES (?, ?, ?)", [name, phone, message], function(err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, id: this.lastID });
    });
  },
  markContactRead: (req, res) => {
    db.run("UPDATE contacts SET is_read = 1 WHERE id = ?", [req.params.id], (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  },
  deleteContact: (req, res) => {
    db.run("DELETE FROM contacts WHERE id = ?", [req.params.id], (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  }
};

module.exports = contentController;
