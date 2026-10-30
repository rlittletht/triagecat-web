
import React from 'react';
import { ToastProvider } from './Components/ToastProvider';
import { createRoot } from 'react-dom/client'
import './index.css'
import { rexBlueThemeLight } from "./rexBlueTheme";
import { FluentProvider } from '@fluentui/react-components'
import { AppContext, TheAppContext } from "./Controller/AppContext";
import { TtApi } from "./Controller/TtApi/TtApi";
import { ImageGrid } from "./Components/ImageGrid";
import { s_staticConfig } from "./StaticConfig";

const appContext: AppContext = new AppContext();

appContext.m_trApi = new TtApi(s_staticConfig.serviceRoot, appContext);


createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <FluentProvider theme={rexBlueThemeLight} style={{ minHeight: "100vh" }}>
            <TheAppContext.Provider value={appContext}>
                <ToastProvider>
                    <ImageGrid initialTileSize={s_staticConfig.defaultTileSize}
                               initialVisibleRows={4}
                               initialPageSize={100}/>
                </ToastProvider>
            </TheAppContext.Provider>
        </FluentProvider>
    </React.StrictMode>
);