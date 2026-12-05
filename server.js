const express = require('express');
const app = express();
const commentsModel = require('./commentsModel');

// Middleware для парсинга JSON из body-запросов
app.use(express.json()); 

// ================= МАРШРУТЫ (REST API) =================

// GET /api/comments
// Поддерживает query-параметр ?post_id=5
app.get('/api/comments', async (req, res) => {
  try {
    const { post_id } = req.query;
    // Если post_id передан, парсим его в число, иначе передаем null
    const filterId = post_id ? parseInt(post_id, 10) : null;
    
    const comments = await commentsModel.getComments(filterId);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
  }
});

// POST /api/comments
app.post('/api/comments', async (req, res) => {
  try {
    const { post_id, author, content } = req.body;

    // Ошибка 400: пустой content (согласно ТЗ)
    if (!content || String(content).trim() === '') {
      return res.status(400).json({ error: 'Поле content не может быть пустым' });
    }

    // Базовая проверка остальных обязательных полей
    if (post_id === undefined || !author) {
      return res.status(400).json({ error: 'Поля post_id и author обязательны' });
    }

    // По ТЗ несуществующий post_id допустим (нет жесткой связи FK в БД)
    const newComment = await commentsModel.createComment(post_id, author, content);
    res.status(201).json(newComment); // 201 Created
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
  }
});

// DELETE /api/comments/:id
app.delete('/api/comments/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const isDeleted = await commentsModel.deleteComment(id);

    if (isDeleted) {
      res.status(204).send(); // 204 No Content (успешно удалено)
    } else {
      res.status(404).json({ error: 'Комментарий не найден' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
  }
});

// ================= ЗАПУСК СЕРВЕРА =================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Сервер запущен на http://localhost:${PORT}');
  console.log('База данных SQLite инициализирована (файл database.sqlite).');
});