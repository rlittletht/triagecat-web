
export interface AddAsset
{
    path: string;
    assetGroupName?: string;
    notes?: string;
}

export const EmptyAddAsset: AddAsset =
{
    path: "",
    assetGroupName: undefined,
    notes: undefined
}