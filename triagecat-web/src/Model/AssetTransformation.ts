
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
    static readonly MirrorX = "https://www.thetasoft.com/assetTransformations/mirrorX";
    static readonly Rotate = "https://www.thetasoft.com/assetTransformations/rotate";
    static readonly BrightnessGamma = "https://www.thetasoft.com/assetTransformations/brightnessGamma";
}

export const ThetacatTriageCatTransformMap: Map<string, string> = new Map<string, string>([
    ["#CAT:transformMirror", AssetTransformationTypes.MirrorX],
    ["#CAT:transformRotate", AssetTransformationTypes.Rotate],
    ["#CAT:transformGamma", AssetTransformationTypes.BrightnessGamma]
]);