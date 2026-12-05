const db = require('./db');

const createComment = (post_id, author, content) => {
  return new Promise((resolve, reject) => {
    const sql = 'INSERT INTO comments (post_id, author, content) VALUES (?, ?, ?)';
    db.run(sql, [post_id, author, content], function (err) {
      if (err) return reject(err);
      resolve({
        id: this.lastID,
        post_id,
        author,
        content,
        created_at: new Date().toISOString() 
      });
    });
  });
};

const getComments = (post_id = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT * FROM comments';
    const params = [];

    if (post_id !== null) {
      sql += ' WHERE post_id = ?';
      params.push(post_id);
    }
    sql += ' ORDER BY created_at ASC';
    
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

const deleteComment = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM comments WHERE id = ?';
    db.run(sql, [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

module.exports = {createComment, getComments, deleteComment
};