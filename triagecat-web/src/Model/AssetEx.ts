import { Asset, EmptyAsset } from "./Asset";
import { AssetTransformation } from "./AssetTransformation";

export interface AssetEx extends Asset
{
    triaged: boolean;
    trashed: boolean;
    assetTransformations: AssetTransformation[];
}

export const EmptyAssetEx: AssetEx =
{
    ...EmptyAsset,
    triaged: false,
    trashed: false,
    assetTransformations: []
}
