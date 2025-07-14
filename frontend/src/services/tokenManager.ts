import AsyncStorage from '@react-native-async-storage/async-storage';

class TokenManager {
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private readonly USER_KEY = 'user';

  async getAccessToken(): Promise<string | null> {
    const token = await AsyncStorage.getItem(this.ACCESS_TOKEN_KEY);
    // console.log('🔑 Getting access token:', { hasToken: !!token });
    return token;
  }

  async setAccessToken(token: string): Promise<void> {
    await AsyncStorage.setItem(this.ACCESS_TOKEN_KEY, token);
    console.log('✅ Access token stored');
  }

  async getRefreshToken(): Promise<string | null> {
    const token = await AsyncStorage.getItem(this.REFRESH_TOKEN_KEY);
    // console.log('🔄 Getting refresh token:', { hasToken: !!token });
    return token;
  }

  async setRefreshToken(token: string): Promise<void> {
    await AsyncStorage.setItem(this.REFRESH_TOKEN_KEY, token);
    console.log('✅ Refresh token stored');
  }

  async getUser(): Promise<any | null> {
    try {
      const userData = await AsyncStorage.getItem(this.USER_KEY);
      const user = userData ? JSON.parse(userData) : null;
      // console.log('👤 Getting user data:', { hasUser: !!user, username: user?.username });
      return user;
    } catch (error) {
      console.error('❌ Error getting user data:', error);
      return null;
    }
  }

  async setUser(user: any): Promise<void> {
    await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(user));
    console.log('✅ User data stored:', { username: user?.username });
  }

  async clearTokens(): Promise<void> {
    await AsyncStorage.multiRemove([
      this.ACCESS_TOKEN_KEY,
      this.REFRESH_TOKEN_KEY,
      this.USER_KEY,
    ]);
    console.log('🧹 All tokens and user data cleared');
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAccessToken();
    const isAuth = !!token;
    // console.log('🔍 Checking authentication:', { isAuthenticated: isAuth });
    return isAuth;
  }
}

export const tokenManager = new TokenManager();
