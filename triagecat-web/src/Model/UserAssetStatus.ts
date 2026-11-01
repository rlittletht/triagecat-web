import { AssetEx } from "./AssetEx";

export interface UserAssetStatus
{
    userId: string;
    assetId: string;
    triaged: boolean;
}

export const EmptyUserAssetStatus: UserAssetStatus = {
    userId: "",
    assetId: "",
    triaged: false
}

export function UserAssetStatusFromUserIdAndAssetEx(userId: string, assetEx: AssetEx): UserAssetStatus
{
    return {
        userId: userId,
        assetId: assetEx.assetId,
        triaged: assetEx.triaged
    };
}