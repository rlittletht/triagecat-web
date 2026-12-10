import { AssetTransformation } from "./AssetTransformation";

export interface AddAsset
{
    path: string;
    assetGroupName?: string;
    notes?: string;
    assetTransformations?: AssetTransformation[];
}

export const EmptyAddAsset: AddAsset =
{
    path: "",
    assetGroupName: undefined,
    notes: undefined,
    assetTransformations: undefined
}