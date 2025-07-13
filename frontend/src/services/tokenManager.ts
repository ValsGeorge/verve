import AsyncStorage from '@react-native-async-storage/async-storage';

class TokenManager {
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private readonly USER_KEY = 'user';

  async getAccessToken(): Promise<string | null> {
    const token = await AsyncStorage.getItem(this.ACCESS_TOKEN_KEY);
    return token;
  }

  async setAccessToken(token: string): Promise<void> {
    await AsyncStorage.setItem(this.ACCESS_TOKEN_KEY, token);
  }

  async getRefreshToken(): Promise<string | null> {
    const token = await AsyncStorage.getItem(this.REFRESH_TOKEN_KEY);
    return token;
  }

  async setRefreshToken(token: string): Promise<void> {
    await AsyncStorage.setItem(this.REFRESH_TOKEN_KEY, token);
  }

  async getUser(): Promise<any | null> {
    try {
      const userData = await AsyncStorage.getItem(this.USER_KEY);
      const user = userData ? JSON.parse(userData) : null;
      return user;
    } catch (error) {
      return null;
    }
  }

  async setUser(user: any): Promise<void> {
    await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  async clearTokens(): Promise<void> {
    await AsyncStorage.multiRemove([
      this.ACCESS_TOKEN_KEY,
      this.REFRESH_TOKEN_KEY,
      this.USER_KEY,
    ]);
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAccessToken();
    const isAuth = !!token;
    return isAuth;
  }
}

export const tokenManager = new TokenManager();
