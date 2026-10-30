import * as React from "react";
import { IAppContext, TheAppContext } from "../Controller/AppContext";
import { EmptyAuthResult } from "../Model/AuthResult";
import { EmptyUserPreferences } from "../Model/UserPreferences";
import { Link } from "@fluentui/react-components";

export interface LogoutProps
{
    onLoggedOut?: () => void;
}

/*----------------------------------------------------------------------------
    %%Class: Logout
----------------------------------------------------------------------------*/
export class Logout extends React.Component<LogoutProps>
{
    declare context: IAppContext;
    static contextType = TheAppContext;

    private async doLogout(): Promise<void>
    {
        await this.context.WebApi.Auth.LogoutUser();
        this.context.authInfo = EmptyAuthResult;
        this.context.userPreferences = EmptyUserPreferences;
        this.props.onLoggedOut?.();
    }

    render(): React.ReactNode
    {
        return (
            <Link href="#" onClick={(ev) =>
            {
                ev.preventDefault();
                void this.doLogout();
            }}>Logout</Link>
        );
    }
}
