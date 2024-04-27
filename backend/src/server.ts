import App from "@/app";
import AuthRoute from "@routes/auth.route";
import UsersRoute from "@routes/users.route";
import validateEnv from "@utils/validateEnv";
import TaskRoute from "@routes/tasks.route";
import CategoriesRoute from "@/routes/categories.route";

async function bootstrap() {
    validateEnv();
    const routes = [
        new UsersRoute(),
        new AuthRoute(),
        new TaskRoute(),
        new CategoriesRoute(),
    ];
    const app = new App();
    await app.initialize(routes);
    app.listen();
}

bootstrap();
