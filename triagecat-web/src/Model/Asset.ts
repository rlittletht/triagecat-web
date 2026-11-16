
export interface Asset
{
    assetId: string;
    path: string;
    notes: string;
    priority: number;
    trashed: boolean;
    triaged: boolean;
}

export const EmptyAsset: Asset = {
    assetId: "",
    path: "",
    notes: "",
    priority: 0,
    trashed: false,
    triaged: false
};