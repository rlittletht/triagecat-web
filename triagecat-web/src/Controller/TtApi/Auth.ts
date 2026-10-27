import { TtApiBase } from "./TtApiBase";
import { IAppContext } from "../AppContext";
import { AuthResult, EmptyAuthResult } from "../../model/AuthResult";
import { WebApiInterop } from "../WebApiInterop";

export class Auth extends TtApiBase
{
    constructor(apiInterop: WebApiInterop, AppContext: IAppContext)
    {
        super(apiInterop, AppContext);
    }

    /*----------------------------------------------------------------------------
        %%Function: Logout
        %%Qualified: Auth.Logout
    ----------------------------------------------------------------------------*/
    async Logout()
    {
        const results = await this.ApiInterop.Fetch("api/auth/Logout", []);

        return results;
    }

    /*----------------------------------------------------------------------------
        %%Function: Login
        %%Qualified: Auth.Login
    ----------------------------------------------------------------------------*/
    async Login(email: string, password: string, groupId?: string): Promise<AuthResult>
    {
        const results = await this.ApiInterop.FetchPost<AuthResult>(
            "api/auth/Login",
            {
                'Email': email,
                'Password': password,
            });

        return results;
    }

    /*----------------------------------------------------------------------------
        %%Function: ChangePassword
        %%Qualified: Auth.ChangePassword
    ----------------------------------------------------------------------------*/
    async ChangePassword(oldPassword: string, newPassword: string): Promise<string | null>
    {
        const result = await this.ApiInterop.FetchPost<string | null>(
            "api/auth/ChangePassword",
            {
                'OldPassword': oldPassword,
                'NewPassword': newPassword
            },
            null);

        return result;
    }

    /*----------------------------------------------------------------------------
        %%Function: GetAuthInfo
        %%Qualified: Auth.GetAuthInfo
    ----------------------------------------------------------------------------*/
    async GetAuthInfo(): Promise<AuthResult>
    {
        const results = await this.ApiInterop.Fetch<AuthResult>(
            "api/auth/GetAuthInfo",
            []);

        return results;
    }
}