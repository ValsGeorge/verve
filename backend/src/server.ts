import App from "@/app";
import AuthRoute from "@routes/auth.route";
import UsersRoute from "@routes/users.route";
import validateEnv from "@utils/validateEnv";
import TaskRoute from "@routes/tasks.route";
import CategoriesRoute from "@/routes/categories.route";
import TimersRoute from "./routes/timers.route";
import SessionsRoute from "./routes/sessions.route";
import RoomsRoute from "./routes/rooms.route";
import MessagesRoute from "./routes/messages.route";
import BoardsRoute from "./routes/boards.route";

async function bootstrap() {
    validateEnv();
    const routes = [
        new UsersRoute(),
        new AuthRoute(),
        new TaskRoute(),
        new CategoriesRoute(),
        new TimersRoute(),
        new SessionsRoute(),
        new RoomsRoute(),
        new MessagesRoute(),
        new BoardsRoute(),
    ];
    const app = new App();
    await app.initialize(routes);
    app.listen();
}

bootstrap();
