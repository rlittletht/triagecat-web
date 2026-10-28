
export interface Asset
{
    assetId: string;
    path: string;
    notes: string;
    priority: number;
}

export const EmptyAsset: Asset = {
    assetId: "",
    path: "",
    notes: "",
    priority: 0
};