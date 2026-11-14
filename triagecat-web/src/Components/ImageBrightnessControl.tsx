import * as React from "react";
import { Slider, Text } from "@fluentui/react-components";

export interface ImageBrightnessControlProps
{
    brightnessGamma: number;
    onBrightnessChanged: (brightnessGamma: number) => void;
}

export class ImageBrightnessControl extends React.PureComponent<ImageBrightnessControlProps>
{
    render(): React.ReactNode
    {
        const { brightnessGamma, onBrightnessChanged } = this.props;

        return (
            <div className="triage-image-viewer-brightness">
                <Text style={{ color: "white" }}>Brightness</Text>
                <Slider
                    min={50}
                    max={300}
                    step={5}
                    value={Math.round(brightnessGamma * 100)}
                    onChange={(_, data) => onBrightnessChanged(data.value / 100)}
                    aria-label="Image brightness"
                />
            </div>
        );
    }
}
