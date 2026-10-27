
import React from 'react';
import {StrictMode} from 'react'
import { ToastProvider } from './components/ToastProvider';
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { rexBlueThemeLight } from "./rexBlueTheme";
import { FluentProvider } from '@fluentui/react-components'
import {AppContext, TheAppContext} from "./controller/AppContext";
import { TtApi } from "./Controller/TtApi/TtApi";

const appContext: AppContext = new AppContext();

appContext.m_trApi = new TtApi("https://localhost:7102", appContext);


createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <FluentProvider theme={rexBlueThemeLight}>
      <TheAppContext.Provider value={appContext}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </TheAppContext.Provider>
    </FluentProvider>
  </React.StrictMode>
);
