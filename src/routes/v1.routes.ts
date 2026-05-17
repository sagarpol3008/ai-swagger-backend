import { Router } from 'express';
import { healthRouter } from '@modules/health';
import { usersRouter } from '@modules/users';
import { authRouter } from '@modules/auth';

const v1Router = Router();

v1Router.use('/health', healthRouter);
v1Router.use('/users', usersRouter);
v1Router.use('/auth', authRouter);

export { v1Router };
