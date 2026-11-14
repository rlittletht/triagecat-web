
export interface AssetTransformation
{
    id: string;
    transformation: string;
    value: string;
}

export const EmptyAssetTransformation: AssetTransformation =
{
    id: "",
    transformation: "",
    value: ""
}

export class AssetTransformationTypes
{
    static readonly Rotate = "https://www.thetasoft.com/assetTransformations/rotate";
    static readonly BrightnessGamma = "https://www.thetasoft.com/assetTransformations/brightnessGamma";
}