interface LoginRequest {
  operatorUserToken: string;
  gameId: string;
  operatorId: string;
  currencyCode: string;
}

interface LoginResponse {
  data: {
    user: {
      id: string;
      userCode: string;
      userName: string;
      firstName: string;
      lastName: string;
      signInIp: string;
      blockChatTillDate: string | null;
      isBlockChatPermanently: boolean;
      createdAt: string;
      updatedAt: string;
    };
    operator: {
      id: string;
      name: string;
      companyUrl: string;
    };
    accessToken: string;
    serverSeedHash: string;
    wallet: {
      balance: number;
      currency: string;
    };
  };
  errors: any[];
}

export class AuthService {
  private static readonly SERVER_URL = process.env.SERVER_URL;

  static async login(loginData: LoginRequest): Promise<string> {
    try {
      console.log('[AuthService] Sending login request with data:', loginData);
      const response = await fetch(`${this.SERVER_URL}/api/v1/user/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      console.log('[AuthService] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[AuthService] Error response:', errorText);
        throw new Error(`Login API request failed with status: ${response.status}`);
      }

      const loginResponse: LoginResponse = await response.json();
      
      if (loginResponse.errors && loginResponse.errors.length > 0) {
        throw new Error(`Login API returned errors: ${JSON.stringify(loginResponse.errors)}`);
      }

      if (!loginResponse.data?.accessToken) {
        throw new Error('Login API response missing accessToken');
      }

      return loginResponse.data.accessToken;
    } catch (error) {
      console.error('[AuthService] Login failed:', error);
      throw error;
    }
  }
}