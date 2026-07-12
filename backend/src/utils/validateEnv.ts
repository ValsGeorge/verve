import { cleanEnv, port, str } from 'envalid';

const validateEnv = () => {
  const env = cleanEnv(process.env, {
    NODE_ENV: str(),
    PORT: port(),

    MONGODB_URI: str({ default: '' }),
    DB_USERNAME: str({ default: '' }),
    DB_PASS: str({ default: '' }),
    DB_HOST: str({ default: '' }),
    DB_NAME: str({ default: '' }),

    SECRET_KEY: str(),
    REFRESH_SECRET_KEY: str(),
  });

  const hasSplitDbVars = env.DB_USERNAME && env.DB_PASS && env.DB_HOST && env.DB_NAME;
  if (!env.MONGODB_URI && !hasSplitDbVars) {
    console.error('Missing MongoDB config: set MONGODB_URI, or all of DB_USERNAME, DB_PASS, DB_HOST, DB_NAME');
    process.exit(1);
  }
};

export default validateEnv;
