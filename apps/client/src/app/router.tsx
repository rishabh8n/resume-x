import { createBrowserRouter } from 'react-router';
import Home from './routes/home';
import ErrorRoute from './routes/error';
import NotFoundRoute from './routes/not-found';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
    errorElement: <ErrorRoute />,
  },
  {
    path: '*',
    element: <NotFoundRoute />,
  },
]);
