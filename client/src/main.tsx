import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { getRouter } from './router'; // Импортируем функцию из твоего файла

// 1. Создаем экземпляр роутера
const router = getRouter();

// 2. Рендерим приложение в DOM
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);