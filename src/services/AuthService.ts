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
  private static getApiBaseUrl() {
    const currentUrl = window.location.href;
    const hostname = window.location.hostname;

    const domainParts = hostname.split('.');
    const rootDomain = domainParts.slice(-2).join('.');

    const devHosts = ['localhost', '127.0.0.1', 'devtunnels', 'wasmer', '10.255.254.154'];
    const isDevEnv = devHosts.some(devHost => hostname.includes(devHost));
    if (isDevEnv) {
      // return 'https://api-test.exagaming.com';
      return 'https://api-test.exagaming.com';
      //return 'https://f0b84a03dc9b.ngrok-free.app';
    }
    if (currentUrl.includes('/prod/')) {
      return `https://api.${rootDomain}`;
    } else if (currentUrl.includes('/stage/')) {
      return `https://api-stage.${rootDomain}`;
    } else if (currentUrl.includes('/pre/')) {
      return `https://api-pre.${rootDomain}`;
    } else if (currentUrl.includes('/test/')) {
      return `https://api-test.${rootDomain}`;
    } else {
      return `https://api.${rootDomain}`;
    }
  }
  private static readonly SERVER_URL = AuthService.getApiBaseUrl();
  //private static readonly SERVER_URL = process.env.SERVER_URL;

  static getServerUrl(): string {
    return this.SERVER_URL;
  }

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
