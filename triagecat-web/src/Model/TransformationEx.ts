import { AssetTransformation, AssetTransformationTypes } from "./AssetTransformation";

export class TransformationEx
{
    m_rotation?: number;
    m_brightness?: number;

    get rotation(): number {return this.m_rotation ?? 0;}
    get brightness(): number {return this.m_brightness ?? 1.0;}

    SetRotation(value: number)
    {
        const newTransformation = new TransformationEx([]);

        newTransformation.m_rotation = value;
        newTransformation.m_brightness = this.m_brightness;

        return newTransformation;
    }

    SetBrightness(value: number)
    {
        const newTransformation = new TransformationEx([]);

        newTransformation.m_rotation = this.m_rotation;
        newTransformation.m_brightness = value;

        return newTransformation;
    }

    constructor(transformations: AssetTransformation[])
    {
        for (const transformation of transformations)
        {
            if (transformation.transformation === AssetTransformationTypes.Rotate)
                this.m_rotation = parseFloat(transformation.value);
            else if (transformation.transformation === AssetTransformationTypes.BrightnessGamma)
                this.m_brightness = parseFloat(transformation.value);
        }
    }

    GetAssetTransformations(assetId: string): AssetTransformation[]
    {
        const transformations: AssetTransformation[] = [];

        if (this.m_rotation !== undefined)
            transformations.push({ id: assetId, transformation: AssetTransformationTypes.Rotate, value: String(this.m_rotation) });
        if (this.m_brightness !== undefined)
            transformations.push({ id: assetId, transformation: AssetTransformationTypes.BrightnessGamma, value: String(this.m_brightness) });

        return transformations;
    }
}
