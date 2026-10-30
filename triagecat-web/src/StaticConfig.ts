
export interface StaticConfig
{
    version: string,
    globalLogging: boolean,
    debuggingInfo: boolean,
    isLocalHost: boolean;
    cdnRoot: string;
    serviceRoot: string;
    perfTimers: boolean;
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
}