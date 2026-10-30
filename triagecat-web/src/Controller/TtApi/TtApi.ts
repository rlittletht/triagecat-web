import { WebApiInterop } from "../WebApiInterop";
import { IAppContext } from "../AppContext";
import { TtApiBase } from "./TtApiBase";
import { Auth } from "./Auth";
import { Assets } from "./Assets";
import { Users } from "./Users";

export class TtApi extends TtApiBase  
{
    Auth: Auth;
    Assets: Assets;
    Users: Users;

    constructor(sApiRoot: string, appContext: IAppContext)
    {
        const apiInterop = new WebApiInterop(sApiRoot, appContext);

        super(apiInterop, appContext);
        this.Auth = new Auth(apiInterop, appContext);
        this.Assets = new Assets(apiInterop, appContext);
        this.Users = new Users(apiInterop, appContext);
    }

    /*----------------------------------------------------------------------------
        %%Function: removeAuth
        %%Qualified: TrApi.removeAuth
    ----------------------------------------------------------------------------*/
    removeAuth()
    {
        this.ApiInterop.removeAuth();
    }

    get isAuthenticated(): boolean { return this.ApiInterop.isAuthenticated }
}
