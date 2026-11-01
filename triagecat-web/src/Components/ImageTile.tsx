import * as React from "react";
import { Button, Tooltip } from "@fluentui/react-components";
import { NoteRegular } from "@fluentui/react-icons";
import { AssetEx } from "../Model/AssetEx";
import { ImagePriority } from "./ImagePriority";
import { TriageState } from "./TriageState";

import "../Styles//ImageTile.css";

interface ImageTileProps
{
    image: AssetEx;
    tilesize: number;
    onRatingChanged: (id: string, rating: number) => void;
    onTriagedChanged: (id: string, triaged: boolean) => void;
    onNotesRequested: (image: AssetEx) => void;
    onImageClicked?: (image: AssetEx) => void;
}

export class ImageTile extends React.PureComponent<ImageTileProps>
{
    render(): React.ReactNode
    {
        const { image, onNotesRequested, onImageClicked } = this.props;
        return (
            <div className="triage-image-tile">
                <img
                    src={image.path}
                    loading="lazy"
                    decoding="async"
                    onClick={() => onImageClicked?.(image)}/>
                <div className="triage-tile-overlay">
                    <ImagePriority
                        tilesize={this.props.tilesize}
                        imagePath={image.path}
                        priority={image.priority}
                        onPriorityChanged={priority => this.props.onRatingChanged(image.assetId, priority)}/>
                    <div className="triage-tile-actions">
                        <TriageState
                            triaged={image.triaged}
                            imagePath={image.path}
                            onTriagedChanged={triaged => this.props.onTriagedChanged(image.assetId, triaged)}
                        />
                        <Tooltip content={image.notes ? "Edit notes" : "Add notes"} relationship="label">
                            <Button
                                size="small"
                                appearance="subtle"
                                className="triage-notes-button"
                                icon={<NoteRegular/>}
                                aria-label={`Edit notes for ${image.path}`}
                                onClick={() => onNotesRequested(image)}/>
                        </Tooltip>
                    </div>
                </div>
                {image.notes && <span className="triage-notes-indicator" title="Has notes"/>}
            </div>
        );
    }
}