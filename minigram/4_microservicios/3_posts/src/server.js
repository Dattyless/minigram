import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { addUserToLocals } from './middlewares/auth.js';
import postsrouter from './routers/posts.router.js';

const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(addUserToLocals);

// Sirvo las imagenes subidas para que el navegador pueda mostrarlas.
app.use('/uploads', express.static('uploads'));

// El frontend corre en otro puerto, asi que habilito CORS.
app.use(cors());

app.use('/posts', postsrouter);

app.listen(port, () => {
  console.log(`Example app listening on port http://localhost:${port}`);
});
