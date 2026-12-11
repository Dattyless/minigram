import express from 'express';
import cookieParser from 'cookie-parser';
import { addUserToLocals } from './middlewares/auth.js';
import authrouter from './routers/auth.router.js';
import cors from 'cors';

const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(addUserToLocals);

// El frontend corre en otro puerto, así que habilito CORS.
app.use(cors());

app.use('/auth', authrouter);

app.listen(port, () => {
  console.log(`Auth microservice listening on port http://localhost:${port}`);
});
