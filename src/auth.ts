// Cognito OAuth configuration
const COGNITO_DOMAIN = 'https://auth.enjoys-restaurant.com';
const CLIENT_ID = 'o439aug72ife47nsefokqtj96';
const REDIRECT_URI = window.location.origin + '/callback';
const SCOPES = 'openid email profile';

export function getGoogleSignInUrl(): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    identity_provider: 'Google',
  });
  return `${COGNITO_DOMAIN}/oauth2/authorize?${params}`;
}

export async function exchangeCodeForTokens(code: string): Promise<{ email: string; idToken: string }> {
  const res = await fetch(`${COGNITO_DOMAIN}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: CLIENT_ID,
      code,
      redirect_uri: REDIRECT_URI,
    }),
  });

  if (!res.ok) throw new Error('Token exchange failed');
  const data = await res.json();

  // Store the id_token for authenticated API calls
  localStorage.setItem('enjoys_id_token', data.id_token);

  // Decode JWT payload to get email (no verification needed — Cognito issued it)
  const payload = JSON.parse(atob(data.id_token.split('.')[1]));
  return { email: payload.email, idToken: data.id_token };
}

export function isCallbackUrl(): boolean {
  return window.location.pathname === '/callback' && window.location.search.includes('code=');
}

export function getCallbackCode(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get('code');
}
