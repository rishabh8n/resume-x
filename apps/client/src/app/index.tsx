import React from 'react';
import AppProvider from './provider';
import { RouterProvider } from 'react-router';
import { router } from './router';

const App: React.FC = () => {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
};

export default App;
