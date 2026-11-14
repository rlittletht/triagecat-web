import * as React from "react";
import { Button } from "@fluentui/react-components";
import {ArrowRotateClockwise24Regular, ArrowRotateCounterclockwise24Regular } from "@fluentui/react-icons";

export interface ImageRotateControlProps
{
    rotate: number;
    onRotateChanged: (rotate: number) => void;
}

export class ImageRotateControl extends React.PureComponent<ImageRotateControlProps>
{
    render(): React.ReactNode
    {
        const { rotate, onRotateChanged } = this.props;

        const rotateIcon = rotate === 270
            ? (<ArrowRotateCounterclockwise24Regular />) : (<ArrowRotateClockwise24Regular />);

        const rotateTransform = rotate == 180 ? "rotate(45deg)" : rotate == 270 ? "rotate(22deg)" : "rotate(-22deg)";

        return (
            <Button
                size="small"
                appearance="subtle"
                className="triage-image-viewer-rotate"
                onClick={() => onRotateChanged(rotate)}
                icon={rotateIcon}
                style={{ transform: rotateTransform }}
            >
            </Button>
        );
    }
}
