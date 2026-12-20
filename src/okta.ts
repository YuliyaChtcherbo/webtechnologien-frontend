import { OktaAuth } from '@okta/okta-auth-js'

// Adresse und Client ID sind öffentlich, kein Geheimnis: Man sieht sie beim Login in der Adresszeile
export const oktaAuth = new OktaAuth({
  issuer: 'https://integrator-9356277.okta.com/oauth2/default',
  clientId: '0oa1b73r46v3F5eVb698',
  redirectUri: window.location.origin + '/login/callback',
  scopes: ['openid', 'profile', 'email'],
})
