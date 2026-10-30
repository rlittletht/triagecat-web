import * as React from "react";
import { Text } from "@fluentui/react-components";
import { Login } from "./Login";

export interface AuthInfoProps
{
    userEmail?: string;
    showLoginLink: boolean;
    onAuthChanged?: () => void;
}

/*----------------------------------------------------------------------------
    %%Class: AuthInfo
----------------------------------------------------------------------------*/
export class AuthInfo extends React.Component<AuthInfoProps>
{
    render(): React.ReactNode
    {
        const { userEmail, showLoginLink, onAuthChanged } = this.props;

        if (userEmail !== undefined && userEmail !== "")
            return <Text>{userEmail}</Text>;

        if (showLoginLink)
            return <Login onLoggedIn={onAuthChanged}/>;

        return null;
    }
}
