
export interface StaticConfig
{
    version: string,
    globalLogging: boolean,
    debuggingInfo: boolean,
    isLocalHost: boolean;
    cdnRoot: string;
    serviceRoot: string;
    perfTimers: boolean;
    availableTileSizes: number[];
    defaultTileSize: number;
    availablePageSizes: number[];
}

const isLocalHost = window.location.host.indexOf('localhost') > -1;

export const s_staticConfig: StaticConfig =
{
    version: "0.8.0.0",
    globalLogging: true && isLocalHost,
    debuggingInfo: false && isLocalHost,
    isLocalHost: isLocalHost,
    cdnRoot: isLocalHost ? "https://localhost:55181" : "https://triagecatstg.z22.web.core.windows.net/",
    serviceRoot: isLocalHost ? "http://localhost:7209" : "https://triagecat-api-a2f7gffwebeyb8hv.westus3-01.azurewebsites.net",
    perfTimers: isLocalHost,
    availableTileSizes: [100, 140, 160, 200, 240, 300, 480],
    defaultTileSize: 160,
    availablePageSizes: [10, 25, 50, 100, 200, 400, 800]
}