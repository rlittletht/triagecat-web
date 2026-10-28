import { TtApiBase } from "./TtApiBase";
import { IAppContext } from "../AppContext";
import { AuthResult, EmptyAuthResult } from "../../model/AuthResult";
import { WebApiInterop } from "../WebApiInterop";
import { Asset } from "../../Model/Asset";
import { MessageTypes } from "../AppContextMessages";

export class Assets extends TtApiBase
{
    constructor(apiInterop: WebApiInterop, AppContext: IAppContext)
    {
        super(apiInterop, AppContext);
    }

    /*----------------------------------------------------------------------------
        %%Function: GetAuthInfo
        %%Qualified: Auth.GetAuthInfo
    ----------------------------------------------------------------------------*/
    async GetAllAssets(): Promise<Asset[]>
    {
        try
        {
            const results = await this.ApiInterop.Fetch<Asset[]>(
                "api/assets/GetAllAssets",
                []);

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error fetching all assets", `${e}`], MessageTypes.MessageBar);
        }

        return []; 
    }
}