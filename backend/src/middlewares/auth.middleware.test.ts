import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { sign } from 'jsonwebtoken';
import { SECRET_KEY } from '@config';
import BoardsRoute from '@routes/boards.route';
import errorMiddleware from '@middlewares/error.middleware';
import AuthService from '@services/auth.service';
import userModel from '@models/users.model';
import { User } from '@interfaces/users.interface';

// Exercises authMiddleware through a real protected route (GET /boards)
// rather than calling it in isolation, so the whole cookie/header parsing +
// error-handling chain is covered end to end.
const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/', new BoardsRoute().router);
  app.use(errorMiddleware);
  return app;
};

describe('authMiddleware (via GET /boards)', () => {
  const app = buildApp();
  const authService = new AuthService();

  let userCounter = 0;
  const registerUser = (): Promise<User> => {
    userCounter += 1;
    return authService.signup({
      id: '',
      username: `mw-user-${userCounter}`,
      email: `mw-user-${userCounter}@example.com`,
      password: 'Password123!',
      confirmPassword: 'Password123!',
      profilePicture: '',
    });
  };

  it('allows a request with a valid token in the Authorization cookie', async () => {
    const user = await registerUser();
    const { token } = authService.createToken(user);

    const res = await request(app)
      .get('/boards')
      .set('Cookie', [`Authorization=${token}`]);

    expect(res.status).toBe(200);
  });

  it('allows a request with a valid Bearer token header', async () => {
    const user = await registerUser();
    const { token } = authService.createToken(user);

    const res = await request(app).get('/boards').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
  });

  it('rejects a request with no token', async () => {
    const res = await request(app).get('/boards');

    expect(res.status).toBe(401);
  });

  it('rejects a request with a malformed token', async () => {
    const res = await request(app).get('/boards').set('Authorization', 'Bearer not-a-real-token');

    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    const user = await registerUser();
    const expiredToken = sign({ _id: user.id }, SECRET_KEY, { expiresIn: -10 });

    const res = await request(app).get('/boards').set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
  });

  it('rejects a token for a user that no longer exists', async () => {
    const user = await registerUser();
    const { token } = authService.createToken(user);
    await userModel.findByIdAndDelete(user.id);

    const res = await request(app).get('/boards').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(401);
  });
});
