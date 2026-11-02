
export interface AssetGroup
{
    id: string;
    name: string;
    description: string;
}

export const EmptyAssetGroup: AssetGroup = {
    id: "",
    name: "",
    description: ""
};