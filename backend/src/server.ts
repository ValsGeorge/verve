import App from "@/app";
import AuthRoute from "@routes/auth.route";
import UsersRoute from "@routes/users.route";
import validateEnv from "@utils/validateEnv";

async function bootstrap() {
    validateEnv();
    const routes = [new UsersRoute(), new AuthRoute()];
    const app = new App();
    await app.initialize(routes);
    app.listen();
}

bootstrap();
