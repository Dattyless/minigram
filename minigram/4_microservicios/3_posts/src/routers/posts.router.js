import express from 'express';
import { isAuth } from '../middlewares/auth.js';
import { createPost, eliminarPost, feed, uploadImage } from '../services/post.service.js';
import { upload } from '../middlewares/upload.js';

const postsrouter = express.Router();

// Sube solo la imagen y devuelve su nombre de archivo.
postsrouter.post('/upload-image', isAuth, upload.single('image'), uploadImage);

// Crea el post usando una imagen ya subida (image_filename) y el caption.
postsrouter.post('/create-post', isAuth, createPost);

postsrouter.get('/delete-post/:id', isAuth, eliminarPost);

// El feed solo se puede leer con un token valido.
postsrouter.get('/feed', isAuth, feed);

export default postsrouter;
