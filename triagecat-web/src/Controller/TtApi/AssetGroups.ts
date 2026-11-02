import { TtApiBase } from "./TtApiBase";
import { IAppContext } from "../AppContext";
import { WebApiInterop } from "../WebApiInterop";
import { MessageTypes } from "../AppContextMessages";
import { EmptyAssetGroup, AssetGroup } from "../../Model/AssetGroup";

export class AssetGroups extends TtApiBase
{
    constructor(apiInterop: WebApiInterop, AppContext: IAppContext)
    {
        super(apiInterop, AppContext);
    }

    /*----------------------------------------------------------------------------
        %%Function: GetAuthInfo
        %%Qualified: Auth.GetAuthInfo
    ----------------------------------------------------------------------------*/
    async GetAllAssetGroups(): Promise<AssetGroup[]>
    {
        try
        {
            const results = await this.ApiInterop.Fetch<AssetGroup[]>(
                "api/assetgroups/GetAllAssetGroups",
                []);

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error fetching all assetgroups", `${e}`], MessageTypes.MessageBar);
        }

        return [];
    }

    async CreateAssetGroup(assetGroup: AssetGroup): Promise<AssetGroup>
    {
        try
        {
            const results = await this.ApiInterop.FetchPost<AssetGroup>(
                "api/assetgroups/CreateAssetGroup",
                assetGroup,
                EmptyAssetGroup);

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error adding assetgroup", `${e}`], MessageTypes.MessageBar);
        }

        return EmptyAssetGroup;
    }
}