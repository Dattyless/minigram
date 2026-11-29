import db from '../database/database.js';

// CREAR COMENTARIO
export const createComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { comment } = req.body;

        const user = db.prepare(
            'SELECT id FROM users WHERE username = ?'
        ).get(req.cookies.username);

        if (!user) {
            return res.redirect('/auth/login');
        }

        db.prepare(`
            INSERT INTO comments (post_id, user_id, comment)
            VALUES (?, ?, ?)
        `).run(postId, user.id, comment);

        res.redirect('/posts/feed');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al crear el comentario');
    }
};

// LISTAR COMENTARIOS
export const listComment = async (req, res) => {
    try {
        const { postId } = req.params;

        const comments = db.prepare(`
            SELECT
                comments.id,
                comments.comment AS content,
                comments.user_id,
                users.username
            FROM comments
            JOIN users ON comments.user_id = users.id
            WHERE comments.post_id = ?
            ORDER BY comments.created_at ASC
        `).all(postId);

        res.json(comments);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al listar los comentarios');
    }
};

// BORRAR COMENTARIO
export const deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;

        const user = db.prepare(
            'SELECT id FROM users WHERE username = ?'
        ).get(req.cookies.username);

        if (!user) {
            return res.redirect('/auth/login');
        }

        // Solo puede borrar el comentario quien lo escribió
        db.prepare(`
            DELETE FROM comments
            WHERE id = ?
            AND user_id = ?
        `).run(commentId, user.id);

        res.redirect('/posts/feed');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al borrar el comentario');
    }
};
