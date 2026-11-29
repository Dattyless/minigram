import db from '../database/database.js';

export const createPost = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('Selecciona una imagen');
        }

        const { caption } = req.body;
        const username = req.cookies.username;

        // Consultamos el user_id del usuario que está creando el post
        const user = db.prepare(
            'SELECT id FROM users WHERE username = ?'
        ).get(username);

        if (!user) {
            return res.status(401).send('Usuario no encontrado');
        }

        // Guardamos el post en la base de datos
        db.prepare(
            'INSERT INTO posts (user_id, caption, image_filename) VALUES (?, ?, ?)'
        ).run(user.id, caption, req.file.filename);

        res.send('Post creado correctamente');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al crear el post');
    }
};

export const createPost2 = async (req, res) => {
    res.render('posts/create-post');
};

// Para eliminar un post
export const eliminarPost = async (req, res) => {
    try {
        const { id } = req.params;
        const username = req.cookies.username;

        const user = db.prepare(
            'SELECT id FROM users WHERE username = ?'
        ).get(username);

        if (!user) {
            return res.status(401).send('Usuario no encontrado');
        }

        const post = db.prepare(
            'SELECT * FROM posts WHERE id = ?'
        ).get(id);

        if (!post) {
            return res.status(404).send('Post no encontrado');
        }

        // Comprobar que el post pertenece al usuario
        if (post.user_id !== user.id) {
            return res.status(403).send('No puedes borrar este post');
        }

        // Borramos likes, comentarios y post en una transacción.
        const deletePost = db.transaction((postId) => {
            db.prepare('DELETE FROM likes WHERE post_id = ?').run(postId);
            db.prepare('DELETE FROM comments WHERE post_id = ?').run(postId);
            db.prepare('DELETE FROM posts WHERE id = ?').run(postId);
        });

        deletePost(id);

        res.redirect('/posts/feed');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al eliminar el post');
    }
};

export const feed = async (req, res) => {
    try {
        const posts = db.prepare(`
            SELECT posts.id, posts.caption, posts.image_filename, users.username
            FROM posts
            INNER JOIN users ON posts.user_id = users.id
            ORDER BY posts.id DESC LIMIT 20
        `).all();

        res.render('posts/feed', { posts });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al cargar el feed');
    }
};
