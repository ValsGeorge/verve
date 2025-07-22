import { getApiBaseUrl } from './networkUtils';

export interface NetworkStatus {
  isConnected: boolean;
  apiUrl: string;
  error?: string;
  responseTime?: number;
}

export const checkNetworkStatus = async (): Promise<NetworkStatus> => {
  const apiUrl = getApiBaseUrl();
  const startTime = Date.now();

  try {
    console.log('🔍 Checking network connectivity...');
    console.log(`   API URL: ${apiUrl}`);

    const response = await fetch(`${apiUrl}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Add a timeout to prevent hanging
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });

    const responseTime = Date.now() - startTime;

    if (response.ok) {
      console.log(`✅ Network check successful (${responseTime}ms)`);
      return {
        isConnected: true,
        apiUrl,
        responseTime,
      };
    } else {
      console.log(`⚠️ Network check failed with status: ${response.status}`);
      return {
        isConnected: false,
        apiUrl,
        error: `HTTP ${response.status}: ${response.statusText}`,
        responseTime,
      };
    }
  } catch (error) {
    const responseTime = Date.now() - startTime;
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    console.log(`❌ Network check failed: ${errorMessage}`);
    console.log(`   Response time: ${responseTime}ms`);

    return {
      isConnected: false,
      apiUrl,
      error: errorMessage,
      responseTime,
    };
  }
};

export const logNetworkDiagnostics = async (): Promise<void> => {
  console.log('🔧 Running network diagnostics...');

  const status = await checkNetworkStatus();

  console.log('📊 Network Diagnostics Results:');
  console.log(`   Connected: ${status.isConnected ? '✅ Yes' : '❌ No'}`);
  console.log(`   API URL: ${status.apiUrl}`);
  console.log(`   Response Time: ${status.responseTime}ms`);

  if (status.error) {
    console.log(`   Error: ${status.error}`);
  }

  // Additional troubleshooting tips
  if (!status.isConnected) {
    console.log('\n🔧 Troubleshooting Tips:');
    console.log('   1. Make sure your backend server is running');
    console.log('   2. Check if the IP address is correct in networkUtils.ts');
    console.log('   3. Verify your device/simulator is on the same network');
    console.log('   4. Try running: cd backend && npm run dev');
    console.log('   5. Check if port 8000 is not blocked by firewall');
  }
};
