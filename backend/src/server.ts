import App from './app';
import AuthRoute from './routes/auth.route';
import UsersRoute from '@routes/users.route';
import validateEnv from '@utils/validateEnv';
import TaskRoute from '@routes/tasks.route';
import CategoriesRoute from '@routes/categories.route';
import TimersRoute from '@routes/timers.route';
import SessionsRoute from '@routes/sessions.route';
import BoardsRoute from '@routes/boards.route';
import MessagesRoute from '@routes/messages.route';
import LabelsRoute from './routes/labels.route';
import ChecklistRoute from './routes/checklist.route';
import ActivitiesRoute from './routes/activities.route';
import HealthRoute from './routes/health.route';

async function bootstrap() {
  validateEnv();
  const routes = [
    new UsersRoute(),
    new AuthRoute(),
    new TaskRoute(),
    new CategoriesRoute(),
    new TimersRoute(),
    new SessionsRoute(),
    new BoardsRoute(),
    new MessagesRoute(),
    new LabelsRoute(),
    new ChecklistRoute(),
    new ActivitiesRoute(),
    new HealthRoute(),
  ];
  const app = new App();
  await app.initialize(routes);
  app.listen();
}

bootstrap();
