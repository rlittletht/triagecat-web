import { WebApiInterop } from "../WebApiInterop";
import { IAppContext } from "../AppContext";
import { TtApiBase } from "./TtApiBase";
import { Auth } from "./Auth";
import { Assets } from "./Assets";
import { AssetGroups } from "./AssetGroups";
import { Users } from "./Users";
import { AssetTransformations } from "./AssetTransformations";

export class TtApi extends TtApiBase  
{
    Auth: Auth;
    Assets: Assets;
    AssetGroups: AssetGroups;
    AssetTransformations: AssetTransformations;
    Users: Users;
    
    constructor(sApiRoot: string, appContext: IAppContext)
    {
        const apiInterop = new WebApiInterop(sApiRoot, appContext);

        super(apiInterop, appContext);
        this.Auth = new Auth(apiInterop, appContext);
        this.Assets = new Assets(apiInterop, appContext);
        this.AssetGroups = new AssetGroups(apiInterop, appContext);
        this.AssetTransformations = new AssetTransformations(apiInterop, appContext);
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
