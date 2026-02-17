export const environment = {
  production: false,
  apiUrl: 'https://rampview-test.fedex.com/api',  // Removed /v1
  api: {
    baseUrl: 'https://rampview-test.fedex.com',
    extension: '/v1/rv/',
    endpoints: {
      messages: {
        messagesEndpoint: '/messages',
        acars: '/acars'
      }
    }
  },
  authConfig: {
    issuer: 'https://fedex-test.okta.com',
    clientId: 'test-client-id',
    redirectUri: 'https://rampview-test.fedex.com/callback',
    scopes: ['openid', 'profile', 'email'],
    pkce: true
  },
  features: {
    enableMockBackend: false,
    enableDebugMode: true,
    enableAnalytics: false
  },
  referenceData: {
    defaultTTL: 1800,           // 30 minutes in test
    enableCaching: true,
    enablePrefetch: false,
    globalDataTypes: [
      'stationCodes',
      'aircraftTypes',
      'alertTypes'
    ]
  },
  logging: {
    level: 'debug',
    enableConsole: true,
    enableRemote: false
  }
};
