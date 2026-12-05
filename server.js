const express = require('express');
const app = express();
const commentsModel = require('./commentsModel');

app.use(express.json()); 

app.get('/api/comments', async (req, res) => {
  try {
    const { post_id } = req.query;
    const filterId = post_id ? parseInt(post_id, 10) : null;
    
    const comments = await commentsModel.getComments(filterId);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
  }
});

app.post('/api/comments', async (req, res) => {
  try {
    const { post_id, author, content } = req.body;

    if (!content || String(content).trim() === '') {
      return res.status(400).json({ error: 'Поле content не может быть пустым' });
    }

    if (post_id === undefined || !author) {
      return res.status(400).json({ error: 'Поля post_id и author обязательны' });
    }

    const newComment = await commentsModel.createComment(post_id, author, content);
    res.status(201).json(newComment);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
  }
});

app.delete('/api/comments/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const isDeleted = await commentsModel.deleteComment(id);

    if (isDeleted) {
      res.status(204).send();
    } else {
      res.status(404).json({ error: 'Комментарий не найден' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Сервер запущен на http://localhost:${PORT}');
  console.log('База данных SQLite инициализирована (файл database.sqlite).');
});