import * as React from "react";
import { Text } from "@fluentui/react-components";
import { Login } from "./Login";
import { Logout } from "./Logout";

export interface AuthInfoProps
{
    userEmail?: string;
    onAuthChanged?: () => void;
}

/*----------------------------------------------------------------------------
    %%Class: AuthInfo
----------------------------------------------------------------------------*/
export class AuthInfo extends React.Component<AuthInfoProps>
{
    render(): React.ReactNode
    {
        const { userEmail, onAuthChanged } = this.props;

        if (userEmail === undefined)
            return <Login onLoggedIn={onAuthChanged}/>;

        return (
            <>
                <Text>{userEmail}</Text>
                <Logout onLoggedOut={onAuthChanged}/>
            </>
        );
    }
}
