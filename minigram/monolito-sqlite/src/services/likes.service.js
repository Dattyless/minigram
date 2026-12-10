import db from '../database/database.js';

export const doIlike = async (req, res) => {
    try {
        const user = db.prepare(
            'SELECT id FROM users WHERE username = ?'
        ).get(req.cookies.username);
        
        if (!user) return res.redirect('/auth/login');

        const likePost = db.prepare(
            'SELECT * FROM likes WHERE user_id = ? AND post_id = ?'
        ).get(user.id, req.params.postId);

        if (likePost) {
            res.json({ liked: true });
        } else {
            res.json({ liked: false });
        }
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al comprobar like');
    }
};

export const switchLike = async (req, res) => {
    try {
        const user = db.prepare(
            'SELECT id FROM users WHERE username = ?'
        ).get(req.cookies.username);
        
        if (!user) return res.redirect('/auth/login');

        const likePost = db.prepare(
            'SELECT * FROM likes WHERE user_id = ? AND post_id = ?'
        ).get(user.id, req.params.postId);

        if (likePost) {
            db.prepare(
                'DELETE FROM likes WHERE user_id = ? AND post_id = ?'
            ).run(user.id, req.params.postId);
        } else {
            db.prepare(
                'INSERT INTO likes (user_id, post_id) VALUES (?, ?)'
            ).run(user.id, req.params.postId);
        }

        res.redirect('/posts/feed');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al alternar like');
    }
};

export const countLike = async (req, res) => {
    try {
        const count = db.prepare(
            'SELECT COUNT(*) as count FROM likes WHERE post_id = ?'
        ).get(req.params.postId);

        res.json({ count: count ? Number(count.count) : 0 });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al contar likes');
    }
};
