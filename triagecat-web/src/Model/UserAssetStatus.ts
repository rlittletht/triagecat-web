import { AssetEx } from "./AssetEx";

export interface UserAssetStatus
{
    userId: string;
    assetId: string;
    triaged: boolean;
    trashed: boolean;
}

export const EmptyUserAssetStatus: UserAssetStatus = {
    userId: "",
    assetId: "",
    triaged: false,
    trashed: false
}

export function UserAssetStatusFromUserIdAndAssetEx(userId: string, assetEx: AssetEx): UserAssetStatus
{
    return {
        userId: userId,
        assetId: assetEx.assetId,
        triaged: assetEx.triaged,
        trashed: assetEx.trashed
    };
}