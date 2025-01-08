const fs = require('fs');
const path = require('path');

const targetPath = path.join(
  __dirname,
  '../src/environments/environment.prod.ts'
);
const envConfigFile = `export const environment = {
  production: true,
  baseUrl: '${process.env['API_URL'] || 'http://localhost:8000'}',
  wsUrl: '${process.env['WS_URL'] || 'ws://localhost:8000'}',
};
`;

fs.writeFileSync(targetPath, envConfigFile);
