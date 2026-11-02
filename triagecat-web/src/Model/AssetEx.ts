import { Asset, EmptyAsset } from "./Asset";

export interface AssetEx extends Asset
{
    triaged: boolean;
    trashed: boolean;
}

export const EmptyAssetEx: AssetEx =
{
    ...EmptyAsset,
    triaged: false,
    trashed: false
}