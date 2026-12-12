import { TtApiBase } from "./TtApiBase";
import { IAppContext } from "../AppContext";
import { WebApiInterop } from "../WebApiInterop";
import { Asset } from "../../Model/Asset";
import { MessageTypes } from "../AppContextMessages";
import { AddAsset } from "../../Model/AddAsset";
import { AssetEx } from "../../Model/AssetEx";
import { UserAssetStatus } from "../../Model/UserAssetStatus";

export class Assets extends TtApiBase
{
    private NormalizeAsset(asset: Asset): Asset
    {
        const priorityValue = Number(asset.priority);

        return {
            ...asset,
            priority: Number.isFinite(priorityValue) ? priorityValue : 0,
            trashed: asset.trashed ? true : false
        };
    }

    private NormalizeAssetEx(asset: AssetEx): AssetEx
    {
        return {
            ...this.NormalizeAsset(asset),
            triaged: asset.triaged ? true : false,
            trashed: asset.trashed ? true : false,
            assetTransformations: asset.assetTransformations ?? []
        };
    }

    constructor(apiInterop: WebApiInterop, AppContext: IAppContext)
    {
        super(apiInterop, AppContext);
    }

    async DeleteAsset(assetId: string): Promise<number>
    {
        try
        {
            const results = await this.ApiInterop.FetchPost<number>(
                "api/assets/DeleteAssets",
                [assetId]
            );

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error deleting asset", `${e}`], MessageTypes.MessageBar);
        }

        return 0;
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

            return results.map(asset => this.NormalizeAsset(asset));
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error fetching all assets", `${e}`], MessageTypes.MessageBar);
        }

        return [];
    }

    async QueryAssets(triaged?: boolean, trashed?: boolean, assetGroupName?: string): Promise<AssetEx[]>
    {
        try
        {
            const results = await this.ApiInterop.FetchPost<AssetEx[]>(
                "api/assets/QueryAssets",
                {
                    ...WebApiInterop.OptionalParam("triaged", triaged),
                    ...WebApiInterop.OptionalParam("trashed", trashed),
                    ...WebApiInterop.OptionalParam("assetGroupName", assetGroupName)
                });

            return results.map(asset => this.NormalizeAssetEx(asset));
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error fetching all assets", `${e}`], MessageTypes.MessageBar);
        }

        return [];
    }

    async AddAssets(assets: AddAsset[]): Promise<number>
    {
        try
        {
            const results = await this.ApiInterop.FetchPost<number>(
                "api/assets/AddAssets",
                assets,
                0);

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error adding assets", `${e}`], MessageTypes.MessageBar);
        }

        return 0;
    }

    /*----------------------------------------------------------------------------
        %%Function: UpdateAsset
        %%Qualified: Assets.UpdateAsset
   ----------------------------------------------------------------------------*/
    async UpdateAsset(baseAsset: Asset, updatedAsset: Asset): Promise<number>
    {
        if (updatedAsset.assetId === "")
            updatedAsset.assetId = baseAsset.assetId;

        if (baseAsset.assetId !== updatedAsset.assetId)
            throw new Error("Asset IDs do not match in update");

        try
        {
            const results = await this.ApiInterop.FetchPost<number>(
                "api/assets/UpdateAsset",
                {
                    baseAsset: baseAsset,
                    updatedAsset: updatedAsset
                });

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error fetching all assets", `${e}`], MessageTypes.MessageBar);
        }

        return 0;
    }

    async UpdateUserAssetStatus(baseUserAssetStatus: UserAssetStatus, updatedUserAssetStatus: UserAssetStatus): Promise<number>
    {
        if (updatedUserAssetStatus.assetId === "")
            updatedUserAssetStatus.assetId = baseUserAssetStatus.assetId;

        if (baseUserAssetStatus.assetId !== updatedUserAssetStatus.assetId)
            throw new Error("Asset IDs do not match in update");

        try
        {
            const results = await this.ApiInterop.FetchPost<number>(
                "api/assets/UpdateUserAssetStatus",
                {
                    baseUserAssetStatus: baseUserAssetStatus,
                    updatedUserAssetStatus: updatedUserAssetStatus
                });

            return results;
        }
        catch (e)
        {
            this.AppContext.Messages.error(["Error updating user asset status", `${e}`], MessageTypes.MessageBar);
        }

        return 0;
    }
}