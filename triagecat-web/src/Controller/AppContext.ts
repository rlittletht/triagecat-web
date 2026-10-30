/*----------------------------------------------------------------------------
    AppContext

    This is the context for the entire app, always available
    in the current component by including in the component definition:

    {
        ...
        context!: IAppContext;
        static contextType = TheAppContext;
        ...
    }
----------------------------------------------------------------------------*/
import React from 'react';
import { AuthResult, EmptyAuthResult } from "../Model/AuthResult";
import { EmptyUserPreferences, UserPreferences } from "../Model/UserPreferences";
import { TtApi } from "./TtApi/TtApi";
import { IAppContextMessages, AppContextMessages } from "./AppContextMessages";
import { PerfTimer } from "./PerfTimer";

export interface IAppContext
{
    Messages: IAppContextMessages;

    // logging
    log(message: string): void;
    logTimeout(message: string, msecVisible: number): void;
    logError(message: string, msecVisible: number): void;
    setLogMessageDelegate(addMessageDelegate: AddLogMessageDelegate): void;

    readonly WebApi: TtApi;

    authInfo: AuthResult;

    userPreferences: UserPreferences;

    updateAuthResult(): Promise<boolean>;

    isAuthenticated: boolean;
}

export interface AddLogMessageDelegate
{
    (message: string, msecVisible: number): void;
}

export class AppContext implements IAppContext
{
    Messages: AppContextMessages = new AppContextMessages();
    m_authResult: AuthResult = EmptyAuthResult;
    m_userPreferences: UserPreferences = EmptyUserPreferences;
    m_addLogMessageDelegate: AddLogMessageDelegate = () => {};
    m_perfTimer: PerfTimer = new PerfTimer();

    m_trApi: TtApi | undefined;

    get WebApi(): TtApi
    {
        return this.m_trApi!;
    }

    get isAuthenticated()
    {
        return this.m_authResult.userId !== "";
    }

    get Timer(): PerfTimer { return this.m_perfTimer; }

    log(message: string, msecVisible: number = 0)
    {
        if (this.m_addLogMessageDelegate != null)
            this.m_addLogMessageDelegate(message, msecVisible);
    }

    logTimeout(message: string, msecVisible: number)
    {
        if (this.m_addLogMessageDelegate != null)
            this.m_addLogMessageDelegate(message, msecVisible);
    }

    logError(message: string, msecVisible: number = 0)
    {
        if (this.m_addLogMessageDelegate != null)
            this.m_addLogMessageDelegate(message, msecVisible);
    }

    setLogMessageDelegate(addMessageDelegate: AddLogMessageDelegate)
    {
        this.m_addLogMessageDelegate = addMessageDelegate;
    }

    get authInfo()
    {
        return this.m_authResult;
    }

    set authInfo(result: AuthResult)
    {
        this.m_authResult = result;
    }

    get userPreferences()
    {
        return this.m_userPreferences;
    }

    set userPreferences(preferences: UserPreferences)
    {
        this.m_userPreferences = preferences;
    }

    async updateAuthResult(): Promise<boolean>
    {
        if (this.isAuthenticated)
            return false;

        if (!this.m_trApi)
            return false;

        try
        {
            this.authInfo = await this.m_trApi.Auth.GetAuthInfo();
            return true;
        }
        catch (exc)
        {
            return false;
        }
    }

}

export const TheAppContext = React.createContext(new AppContext());