import * as React from "react";
import { Button, Tooltip } from "@fluentui/react-components";
import { NoteRegular } from "@fluentui/react-icons";
import { AssetEx } from "../Model/AssetEx";

export interface ImageNotesProps
{
    image: AssetEx;
    onNotesRequested: (image: AssetEx) => void;
}

export class ImageNotes extends React.PureComponent<ImageNotesProps>
{
    render(): React.ReactNode
    {
        const { image, onNotesRequested } = this.props;

        return (
            <Tooltip content={image.notes ? "Edit notes" : "Add notes"} relationship="label">
                <Button
                    size="large"
                    appearance="subtle"
                    className="triage-notes-button"
                    icon={<NoteRegular/>}
                    aria-label={`Edit notes for ${image.path}`}
                    onClick={() => onNotesRequested(image)}
                />
            </Tooltip>
        );
    }
}
