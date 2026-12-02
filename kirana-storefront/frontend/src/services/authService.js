import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserAttribute,
  CognitoUserPool
} from 'amazon-cognito-identity-js';

let poolPromise;

async function getUserPool() {
  if (!poolPromise) {
    poolPromise = fetch('/config.json', { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) throw new Error('Could not load AWS Cognito configuration.');
      const config = await response.json();
      if (!config.userPoolId || !config.clientId) throw new Error('Cognito configuration is incomplete.');
      return new CognitoUserPool({ UserPoolId: config.userPoolId, ClientId: config.clientId });
    });
  }
  return poolPromise;
}

function getSession(user) {
  return new Promise((resolve, reject) => {
    user.getSession((error, session) => {
      if (error) reject(error);
      else resolve(session);
    });
  });
}

function userFromSession(session) {
  const claims = session.getIdToken().decodePayload();
  return {
    id: claims.sub,
    email: claims.email,
    name: claims.name || claims.email,
    emailVerified: claims.email_verified === true || claims.email_verified === 'true'
  };
}

function authenticate(user, email, password) {
  return new Promise((resolve, reject) => {
    user.authenticateUser(new AuthenticationDetails({ Username: email, Password: password }), {
      onSuccess: (session) => resolve({ success: true, customer: userFromSession(session) }),
      onFailure: reject,
      newPasswordRequired: () => reject(new Error('A password reset is required for this account.'))
    });
  });
}

export const authService = {
  async register(email, password, name, phone) {
    const pool = await getUserPool();
    const attributes = [
      new CognitoUserAttribute({ Name: 'email', Value: email.trim().toLowerCase() }),
      ...(name ? [new CognitoUserAttribute({ Name: 'name', Value: name.trim() })] : []),
      ...(phone ? [new CognitoUserAttribute({ Name: 'phone_number', Value: phone.trim() })] : [])
    ];

    return new Promise((resolve, reject) => {
      pool.signUp(email.trim().toLowerCase(), password, attributes, [], (error) => {
        if (error) reject(error);
        else resolve({ success: true, needsConfirmation: true, email: email.trim().toLowerCase() });
      });
    });
  },

  async confirmSignUp(email, code) {
    const pool = await getUserPool();
    const user = new CognitoUser({ Username: email.trim().toLowerCase(), Pool: pool });
    return new Promise((resolve, reject) => {
      user.confirmRegistration(code.trim(), true, (error) => {
        if (error) reject(error);
        else resolve({ success: true });
      });
    });
  },

  async resendConfirmationCode(email) {
    const pool = await getUserPool();
    const user = new CognitoUser({ Username: email.trim().toLowerCase(), Pool: pool });
    return new Promise((resolve, reject) => {
      user.resendConfirmationCode((error) => {
        if (error) reject(error);
        else resolve({ success: true });
      });
    });
  },

  async login(email, password, shopSlug) {
    const pool = await getUserPool();
    const user = new CognitoUser({ Username: email.trim().toLowerCase(), Pool: pool });
    const result = await authenticate(user, email.trim().toLowerCase(), password);
    if (shopSlug) localStorage.setItem('shopSlug', shopSlug);
    return { ...result, token: (await getSession(user)).getIdToken().getJwtToken() };
  },

  async logout() {
    const pool = await getUserPool();
    pool.getCurrentUser()?.signOut();
    localStorage.removeItem('shopSlug');
    return { success: true };
  },

  async getCurrentUser() {
    const pool = await getUserPool();
    const user = pool.getCurrentUser();
    if (!user) return null;
    try {
      const session = await getSession(user);
      return session.isValid() ? userFromSession(session) : null;
    } catch {
      return null;
    }
  },

  async getIdToken() {
    const pool = await getUserPool();
    const user = pool.getCurrentUser();
    if (!user) return null;
    try {
      const session = await getSession(user);
      return session.isValid() ? session.getIdToken().getJwtToken() : null;
    } catch {
      return null;
    }
  },

  async getProfile() {
    const customer = await this.getCurrentUser();
    return customer ? { success: true, customer } : { success: false, error: 'Not signed in' };
  },

  async updateProfile(name, phone) {
    const pool = await getUserPool();
    const user = pool.getCurrentUser();
    if (!user) return { success: false, error: 'Not signed in' };
    const attributes = [
      ...(name ? [new CognitoUserAttribute({ Name: 'name', Value: name.trim() })] : []),
      ...(phone ? [new CognitoUserAttribute({ Name: 'phone_number', Value: phone.trim() })] : [])
    ];
    await new Promise((resolve, reject) => user.updateAttributes(attributes, (error) => error ? reject(error) : resolve()));
    return { success: true, customer: await this.getCurrentUser() };
  },

  async refreshToken() {
    return this.getIdToken();
  },

  async getStoredUser() {
    return this.getCurrentUser();
  },

  async isAuthenticated() {
    return Boolean(await this.getIdToken());
  }
};

export default authService;
