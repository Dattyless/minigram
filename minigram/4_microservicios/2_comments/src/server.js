import express from 'express';
import cookieParser from 'cookie-parser';
import { addUserToLocals } from './middlewares/auth.js';

import commentsRouter from './routers/comments.router.js';
import cors from 'cors';
const app = express()
const port = 3000


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(addUserToLocals); 

// El frontend corre en otro puerto, así que habilito CORS.
app.use(cors());

app.use('/comments', commentsRouter);


app.listen(port, () => {
  console.log(`Example app listening on port http://localhost:${port}`)
})