import * as React from "react";
import { Button } from "@fluentui/react-components";

export interface TriageStateProps
{
    triaged: boolean;
    imagePath: string;
    onTriagedChanged: (triaged: boolean) => void;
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
                className="triage-triaged-button"
                aria-pressed={triaged}
                aria-label={`Set triaged for ${imagePath}`}
                onClick={() => onTriagedChanged(!triaged)}>
                {triaged ? "Triaged" : "Not Triaged"}
            </Button>
        );
    }
}
