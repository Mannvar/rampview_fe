export const environment = {
  production: false,
  apiUrl: '/api',  // Use relative path to go through proxy
  api: {
        baseUrl: "http://localhost:8999",
        extension: "/api/v1/rv",
        endpoints: {
            messages: {
                messagesEndpoint: '/messages',
                acars: '/acars'
            }
          }
        },
  authConfig: {
    issuer: 'https://fedex-dev.okta.com',
    clientId: 'dev-client-id',
    redirectUri: 'http://localhost:4200/callback',
    scopes: ['openid', 'profile', 'email'],
    pkce: true
  },
  features: {
    enableMockBackend: false,    // Disabled - using real backend API
    enableDebugMode: true,
    enableAnalytics: false
  },
  referenceData: {
    defaultTTL: 3600,           // 1 hour in seconds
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
