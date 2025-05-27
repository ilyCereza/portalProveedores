import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import addOAuthInterceptor, { OAuthInterceptorConfig } from 'axios-oauth-1.0a';

interface EnvConfig {
  apiBaseUrl: string;
  clientCertPath: string;
  clientCertPassphrase: string;
  consumerKey: string;
  consumerSecret: string;
  token: string;
  tokenSecret: string;
}

let configuredAxiosInstance: AxiosInstance | null = null;
let config: EnvConfig | null = null;
let pfxBuffer: Buffer | null = null;

function setupApiClient() {
  if (configuredAxiosInstance) {
    console.log('API Client already set up.');
    return;
  }

  console.log('Setting up API Client...');

  const apiBaseUrl = process.env['API_BASE_URL'];
  const clientCertPath = process.env['CLIENT_CERT_PATH'];
  const clientCertPassphrase = process.env['CLIENT_CERT_PASSPHRASE'];
  const consumerKey = process.env['AUTH_CONSUMER_KEY'];
  const consumerSecret = process.env['AUTH_CONSUMER_SECRET'];
  const token = process.env['AUTH_TOKEN'];
  const tokenSecret = process.env['AUTH_TOKEN_SECRET'];

  if (
    !apiBaseUrl ||
    !clientCertPath ||
    !clientCertPassphrase ||
    !consumerKey ||
    !consumerSecret ||
    !token ||
    !tokenSecret
  ) {
    console.error(
      'FATAL ERROR: Missing required environment variables for API client.'
    );
    console.error(
      'Ensure API_BASE_URL, CLIENT_CERT_PATH, and CLIENT_CERT_PASSPHRASE are set.'
    );
    process.exit(1);
  }

  config = {
    apiBaseUrl,
    clientCertPath,
    clientCertPassphrase,
    consumerKey,
    consumerSecret,
    token,
    tokenSecret,
  };

  try {
    const absoluteCertPath = path.resolve(clientCertPath);
    console.log(`Loading certificate from: ${absoluteCertPath}`);
    pfxBuffer = fs.readFileSync(absoluteCertPath);
    console.log('Certificate loaded successfully.');
  } catch (error) {
    console.error(
      `FATAL ERROR: Could not read certificate file from ${config.clientCertPath}:`,
      error
    );
    process.exit(1);
  }

  try {
    configuredAxiosInstance = axios.create({
      baseURL: config.apiBaseUrl,
      httpsAgent: new (require('https').Agent)({
        pfx: pfxBuffer,
        passphrase: config.clientCertPassphrase,
        rejectUnauthorized: false,
      }),
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
    const options: OAuthInterceptorConfig = {
      algorithm: 'HMAC-SHA256',
      key: config.consumerKey,
      secret: config.consumerSecret,
      token: config.token,
      tokenSecret: config.tokenSecret,
      realm: '985712_INT',
    };
    addOAuthInterceptor(configuredAxiosInstance, options);

    console.log('Axios instance configured with client certificate.');
  } catch (error) {
    console.error(
      'FATAL ERROR: Could not create configured Axios instance:',
      error
    );
    process.exit(1);
  }
}

setupApiClient();

export async function sendClientCertRequest<T, R>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  url: string,
  data?: R,
  requestHeaders?: Record<string, string>
): Promise<T> {
  if (!configuredAxiosInstance || !config) {
    throw new Error(
      'API client is not initialized. Call setupApiClient() first.'
    );
  }

  const requestConfig: AxiosRequestConfig = {
    method: method.toLowerCase(),
    url: url,
    data: data,
    headers: requestHeaders,
  };

  console.log(`Making ${method} request to ${url}...`);

  try {
    const response = await configuredAxiosInstance.request<T>(requestConfig);
    console.log(`Request to ${url} successful. Status: ${response.status}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(`Axios request error for ${method} ${url}:`, error.message);
      if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Data:', error.response.data);
        console.error('Headers:', error.response.headers);
      } else if (error.request) {
        console.error('No response received:', error.request);
      } else {
        console.error('Error setting up request:', error.message);
      }
      throw error;
    } else {
      console.error(
        `Unexpected error during request to ${method} ${url}:`,
        error
      );
      throw error;
    }
  }
}

export type SendClientCertRequest = typeof sendClientCertRequest;
