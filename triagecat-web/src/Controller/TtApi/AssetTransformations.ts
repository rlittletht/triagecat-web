import { TtApiBase } from "./TtApiBase";
import { IAppContext } from "../AppContext";
import { WebApiInterop } from "../WebApiInterop";
import { MessageTypes } from "../AppContextMessages";
import { AssetTransformation } from "../../Model/AssetTransformation";

export class AssetTransformations extends TtApiBase
{
    constructor(apiInterop: WebApiInterop, AppContext: IAppContext)
    {
        super(apiInterop, AppContext);
    }

    async SetAssetTransformation(assetTransformation: AssetTransformation): Promise<boolean>
    {
        try
        {
            const results = await this.ApiInterop.FetchPost<boolean>(
                "api/assets/SetAssetTransformation",
                { "assetTransformation": assetTransformation},
                false);

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error setting asset transformation", `${e}`], MessageTypes.MessageBar);
        }

        return false;
    }
}