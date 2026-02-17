export const environment = {
  production: true,
  apiUrl: 'http://localhost:8080/api',  // Production API URL
  api: {
    baseUrl: 'http://localhost:8080',
    extension: '/v1/rv/',
    endpoints: {
      messages: {
        messagesEndpoint: '/messages',
        acars: '/acars'
      }
    }
  },
  authConfig: {
    issuer: 'https://fedex.okta.com',
    clientId: 'prod-client-id',
    redirectUri: 'https://rampview.fedex.com/callback',
    scopes: ['openid', 'profile', 'email'],
    pkce: true
  },
  features: {
    enableMockBackend: false,
    enableDebugMode: false,
    enableAnalytics: true
  },
  referenceData: {
    defaultTTL: 3600,           // 1 hour in seconds
    enableCaching: true,
    enablePrefetch: true,       // Enable prefetching in production
    globalDataTypes: [
      'stationCodes',
      'aircraftTypes',
      'alertTypes'
    ]
  },
  logging: {
    level: 'error',
    enableConsole: false,
    enableRemote: true
  }
};
