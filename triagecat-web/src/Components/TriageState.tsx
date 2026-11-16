import * as React from "react";
import { Button } from "@fluentui/react-components";
import {CheckmarkCircleRegular, CheckmarkCircleFilled } from "@fluentui/react-icons";

export interface TriageStateProps
{
    triaged: boolean;
    imagePath: string;
    buttonClassName?: string;
    onTriagedChanged: (triaged: boolean) => void;
    buttonAppearance: "secondary" | "subtle";
}

export class TriageState extends React.PureComponent<TriageStateProps>
{
    render(): React.ReactNode
    {
        const { triaged, imagePath, onTriagedChanged } = this.props;

        return (
            <Button
                size="small"
                appearance={triaged ? "primary" : "secondary"}
                className={this.props.buttonClassName}
                appearance={this.props.buttonAppearance}
                aria-pressed={triaged}
                icon={triaged ? <CheckmarkCircleFilled /> : <CheckmarkCircleRegular />}
                aria-label={`Set triaged for ${imagePath}`}
                onClick={() => onTriagedChanged(!triaged)}>
            </Button>
        );
    }
}
