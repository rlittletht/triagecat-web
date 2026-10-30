import * as React from "react";
import { Link, Text } from "@fluentui/react-components";

export interface AuthInfoProps
{
    userEmail?: string;
    showLoginLink: boolean;
}

/*----------------------------------------------------------------------------
    %%Class: AuthInfo
----------------------------------------------------------------------------*/
export class AuthInfo extends React.Component<AuthInfoProps>
{
    render(): React.ReactNode
    {
        const { userEmail, showLoginLink } = this.props;

        if (userEmail !== undefined && userEmail !== "")
            return <Text>{userEmail}</Text>;

        if (showLoginLink)
            return <Link href="#">Login</Link>;

        return null;
    }
}
