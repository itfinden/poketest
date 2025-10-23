export const RUM_CONFIG = {
    serviceName: 'pokemon-app',
    serverUrl: 'https://elastic.netprovider.cl/apm/',
    serviceVersion: '1.0.0',
    environment: __DEV__ ? 'development' : 'production',
};