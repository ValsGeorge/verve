#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// Ensure we use the local TypeScript version
process.env.TS_NODE_PROJECT = path.join(__dirname, 'tsconfig.json');

// Set the TypeScript path to the local installation
const localTscPath = path.join(__dirname, 'node_modules', '.bin', 'tsc');
process.env.TYPESCRIPT_PATH = localTscPath;

console.log('Using TypeScript from:', localTscPath);

// Run the Angular CLI build
const ngPath = path.join(__dirname, 'node_modules', '.bin', 'ng');
const args = process.argv.slice(2);

const child = spawn(ngPath, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    TYPESCRIPT_PATH: localTscPath,
  },
});

child.on('close', (code) => {
  process.exit(code);
});

child.on('error', (error) => {
  console.error('Error running Angular CLI:', error);
  process.exit(1);
});
