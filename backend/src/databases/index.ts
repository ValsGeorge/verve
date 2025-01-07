import { DB_HOST, DB_USERNAME, DB_PASS, DB_NAME } from "@config";

// import { Sequelize } from 'sequelize';
// import path from 'path';

// const sequelize = new Sequelize({
//     dialect: 'sqlite',
//     storage: path.join(__dirname, 'db.sqlite'),
//     logging: false,
// });

// export default sequelize;

// ? MongoDB Atlas connection string
export const dbConnection = {
    url:
        process.env.NODE_ENV === "production"
            ? process.env.MONGODB_URI // Use complete URI from Heroku config
            : `mongodb+srv://${DB_USERNAME}:${DB_PASS}@${DB_HOST}/${DB_NAME}`, // Use for local development
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    },
};

// Log the connection URL (make sure to mask sensitive info)
const maskedUrl = dbConnection.url.replace(/:([^@]+)@/, ":****@");
console.log("MongoDB Connection URL:", maskedUrl);
console.log("Environment:", process.env.NODE_ENV);
console.log("MONGODB_URI type:", typeof process.env.MONGODB_URI);

// ? MongoDB local connection string
// export const dbConnection = {
//     url: `mongodb://127.0.0.1:27017/`,
//     options: {
//         useNewUrlParser: true,
//         useUnifiedTopology: true,
//     },
// };
