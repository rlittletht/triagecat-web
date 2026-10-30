import { TtApiBase } from "./TtApiBase";
import { IAppContext } from "../AppContext";
import { AuthResult } from "../../Model/AuthResult";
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
    async LogoutUser(): Promise<void>
    {
        await this.ApiInterop.Fetch("api/auth/Logout", []);
    }

    async Logout()
    {
        await this.LogoutUser();
    }

    /*----------------------------------------------------------------------------
        %%Function: Login
        %%Qualified: Auth.Login
    ----------------------------------------------------------------------------*/
    async Login(email: string, password: string): Promise<AuthResult>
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