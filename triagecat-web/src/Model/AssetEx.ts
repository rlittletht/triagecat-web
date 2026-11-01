import { Asset, EmptyAsset } from "./Asset";

export interface AssetEx extends Asset
{
    triaged: boolean;
}

export const EmptyAssetEx: AssetEx =
{
    ...EmptyAsset,
    triaged: false
}