#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

console.log('=== TypeScript Version Debug ===');

try {
  // Check local TypeScript version
  const localTscPath = path.join(__dirname, 'node_modules', '.bin', 'tsc');
  console.log('Local TypeScript path:', localTscPath);

  const localVersion = execSync(`${localTscPath} --version`, {
    encoding: 'utf8',
  });
  console.log('Local TypeScript version:', localVersion.trim());

  // Check global TypeScript version
  try {
    const globalVersion = execSync('tsc --version', { encoding: 'utf8' });
    console.log('Global TypeScript version:', globalVersion.trim());
  } catch (error) {
    console.log('No global TypeScript found');
  }

  // Check Angular CLI version
  const ngPath = path.join(__dirname, 'node_modules', '.bin', 'ng');
  const ngVersion = execSync(`${ngPath} version`, { encoding: 'utf8' });
  console.log('Angular CLI version:', ngVersion.trim());
} catch (error) {
  console.error('Error checking versions:', error.message);
  process.exit(1);
}

console.log('=== End Debug ===');
