import { createHash } from 'crypto';
import AuthService from './auth.service';
import userModel from '@models/users.model';
import refreshTokenModel from '@models/refreshToken.model';
import passwordResetModel from '@models/passwordReset.model';
import { CreateUserDto } from '@dtos/users.dto';
import { User } from '@interfaces/users.interface';

describe('AuthService', () => {
  const authService = new AuthService();

  const baseUser: CreateUserDto = {
    id: '',
    username: 'jdoe',
    email: 'jdoe@example.com',
    password: 'Password123!',
    confirmPassword: 'Password123!',
    profilePicture: '',
  };

  describe('signup', () => {
    it('creates a user with a hashed password', async () => {
      const user = await authService.signup(baseUser);

      expect(user.username).toBe(baseUser.username);
      expect(user.password).not.toBe(baseUser.password);

      const stored = await userModel.findOne({ username: baseUser.username });
      expect(stored).not.toBeNull();
    });

    it('rejects a duplicate username', async () => {
      await authService.signup(baseUser);

      await expect(authService.signup({ ...baseUser, email: 'other@example.com' })).rejects.toMatchObject({
        status: 409,
      });
    });

    it('rejects a duplicate email', async () => {
      await authService.signup(baseUser);

      await expect(authService.signup({ ...baseUser, username: 'other' })).rejects.toMatchObject({
        status: 409,
      });
    });

    it('rejects a mismatched password confirmation', async () => {
      await expect(authService.signup({ ...baseUser, confirmPassword: 'something-else' })).rejects.toMatchObject({
        status: 400,
      });
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      await authService.signup(baseUser);
    });

    it('logs in with correct credentials', async () => {
      const result = await authService.login({ username: baseUser.username, password: baseUser.password });

      expect(result.accessToken).toEqual(expect.any(String));
      expect(result.findUser.username).toBe(baseUser.username);
      expect(result.findUser.password).toBeUndefined();
    });

    it('rejects an unknown username', async () => {
      await expect(authService.login({ username: 'nobody', password: 'irrelevant' })).rejects.toMatchObject({
        status: 409,
      });
    });

    it('rejects a wrong password', async () => {
      await expect(
        authService.login({ username: baseUser.username, password: 'wrong-password' }),
      ).rejects.toMatchObject({ status: 409 });
    });
  });

  describe('refresh tokens', () => {
    let user: User;

    beforeEach(async () => {
      user = await authService.signup(baseUser);
    });

    it('issues and stores a refresh token for the user', async () => {
      const tokenData = await authService.createRefreshToken(user);

      expect(tokenData.token).toEqual(expect.any(String));

      const stored = await refreshTokenModel.findOne({ token: tokenData.token });
      expect(stored?.isValid).toBe(true);
      expect(stored?.userId.toString()).toBe(user.id);
    });

    it('verifies a valid, stored refresh token', async () => {
      const tokenData = await authService.createRefreshToken(user);

      const verified = await authService.verifyRefreshToken(tokenData.token);
      expect(verified._id).toBe(user.id);
    });

    it('rejects a rotated/invalidated refresh token', async () => {
      const tokenData = await authService.createRefreshToken(user);
      await authService.invalidateRefreshToken(tokenData.token, user.id);

      await expect(authService.verifyRefreshToken(tokenData.token)).rejects.toMatchObject({ status: 401 });
    });

    it('rejects a malformed refresh token', async () => {
      await expect(authService.verifyRefreshToken('not-a-real-jwt')).rejects.toMatchObject({ status: 401 });
    });
  });

  describe('password reset', () => {
    beforeEach(async () => {
      await authService.signup(baseUser);
    });

    it('creates a reset token for a known email', async () => {
      const token = await authService.createPasswordResetToken(baseUser.email);

      expect(token).toEqual(expect.any(String));

      const hashedToken = createHash('sha256').update(token).digest('hex');
      const stored = await passwordResetModel.findOne({ token: hashedToken });
      expect(stored).not.toBeNull();
    });

    it('rejects an unknown email', async () => {
      await expect(authService.createPasswordResetToken('nope@example.com')).rejects.toMatchObject({
        status: 404,
      });
    });

    it('resets the password with a valid token and allows login with the new password', async () => {
      const token = await authService.createPasswordResetToken(baseUser.email);
      await authService.resetPassword(token, 'NewPassword456!', 'NewPassword456!');

      const result = await authService.login({ username: baseUser.username, password: 'NewPassword456!' });
      expect(result.accessToken).toEqual(expect.any(String));
    });

    it('rejects mismatched new passwords', async () => {
      const token = await authService.createPasswordResetToken(baseUser.email);

      await expect(authService.resetPassword(token, 'a', 'b')).rejects.toMatchObject({ status: 400 });
    });

    it('rejects an invalid or expired token', async () => {
      await expect(authService.resetPassword('bogus-token', 'x', 'x')).rejects.toMatchObject({ status: 400 });
    });

    it('consumes the token so it cannot be reused', async () => {
      const token = await authService.createPasswordResetToken(baseUser.email);
      await authService.resetPassword(token, 'NewPassword456!', 'NewPassword456!');

      await expect(
        authService.resetPassword(token, 'AnotherPassword789!', 'AnotherPassword789!'),
      ).rejects.toMatchObject({ status: 400 });
    });
  });
});
