import db from '../database/database.js';

// Sube solo la imagen: multer ya la guardo y aqui devolvemos su filename.
export const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Selecciona una imagen' });
        }
        res.status(201).json({ filename: req.file.filename });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al subir la imagen' });
    }
};

// Crea el post a partir de una imagen ya subida.
export const createPost = async (req, res) => {
    try {
        const { caption, image_filename } = req.body;
        const username = res.locals.user?.username;

        if (!image_filename) {
            return res.status(400).json({ message: 'Falta la imagen del post' });
        }

        const userResult = await db.query(
            'SELECT id FROM users WHERE username = $1',
            [username]
        );
        const user = userResult.rows[0];

        if (!user) {
            return res.status(401).json({ message: 'Usuario no encontrado' });
        }

        await db.query(
            'INSERT INTO posts (user_id, caption, image_filename) VALUES ($1, $2, $3)',
            [user.id, caption ?? '', image_filename]
        );

        res.status(201).json({ success: true, message: 'Post creado correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al crear el post' });
    }
};

// Elimina un post (solo si pertenece al usuario).
export const eliminarPost = async (req, res) => {
    try {
        const { id } = req.params;
        const username = res.locals.user?.username;

        const userResult = await db.query(
            'SELECT id FROM users WHERE username = $1',
            [username]
        );
        const user = userResult.rows[0];

        if (!user) {
            return res.status(401).json({ message: 'Usuario no encontrado' });
        }

        const postResult = await db.query('SELECT * FROM posts WHERE id = $1', [id]);
        const post = postResult.rows[0];

        if (!post) {
            return res.status(404).json({ message: 'Post no encontrado' });
        }

        if (post.user_id !== user.id) {
            return res.status(403).json({ message: 'No puedes borrar este post' });
        }

        await db.query('DELETE FROM likes WHERE post_id = $1', [id]);
        await db.query('DELETE FROM comments WHERE post_id = $1', [id]);
        await db.query('DELETE FROM posts WHERE id = $1', [id]);

        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al eliminar el post' });
    }
};

// Devuelvo el feed en JSON porque lo consume Angular.
export const feed = async (req, res) => {
    try {
        const postsResult = await db.query(`
            SELECT posts.id, posts.caption, posts.image_filename, users.username, users.avatar_filename
            FROM posts
            INNER JOIN users ON posts.user_id = users.id
            ORDER BY posts.id DESC LIMIT 20
        `);
        res.json({ posts: postsResult.rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al cargar el feed' });
    }
};
