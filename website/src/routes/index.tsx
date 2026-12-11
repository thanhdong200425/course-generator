import { createBrowserRouter } from 'react-router-dom';
import Login from '../pages/Login';

// Main application routes setup
export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    // Protected route layout or home page
    element: <div className="p-8 text-center text-xl">Welcome to the home page!</div>,
  },
]);
