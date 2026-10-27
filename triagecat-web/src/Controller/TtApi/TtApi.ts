import { WebApiInterop } from "../WebApiInterop";
import { IAppContext } from "../AppContext";
import { TtApiBase } from "./TtApiBase";
import { Auth } from "./Auth";

export class TtApi extends TtApiBase  
{
    Auth: Auth;

    constructor(sApiRoot: string, appContext: IAppContext)
    {
        const apiInterop = new WebApiInterop(sApiRoot, appContext);

        super(apiInterop, appContext);
        this.Auth = new Auth(apiInterop, appContext);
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
