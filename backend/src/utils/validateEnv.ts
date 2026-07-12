import { cleanEnv, port, str } from 'envalid';

const validateEnv = () => {
  cleanEnv(process.env, {
    NODE_ENV: str(),
    PORT: port(),
    DB_USERNAME: str(),
    DB_PASS: str(),
    DB_HOST: str(),
    DB_NAME: str(),

    SECRET_KEY: str(),
    REFRESH_SECRET_KEY: str(),
  });
};

export default validateEnv;
