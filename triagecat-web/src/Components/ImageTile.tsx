import * as React from "react";
import { AssetEx } from "../Model/AssetEx";
import { ImagePriority } from "./ImagePriority";
import { ImageNotes } from "./ImageNotes";
import { ImageTrash } from "./ImageTrash";
import { ImageDelete } from "./ImageDelete";
import { TriageState } from "./TriageState";

import "../Styles//ImageTile.css";
import { TransformationEx } from "../Model/TransformationEx";
import { GammaImage } from "./GammaImage";

interface ImageTileProps
{
    image: AssetEx;
    tilesize: number;
    onRatingChanged: (id: string, rating: number) => void;
    onTriagedChanged: (id: string, triaged: boolean) => void;
    onTrashRequested: (image: AssetEx) => void;
    onDeleteRequested: (image: AssetEx) => void;
    onNotesRequested: (image: AssetEx) => void;
    onImageClicked?: (image: AssetEx) => void;
    showDeleteAsset: boolean;
}

export class ImageTile extends React.PureComponent<ImageTileProps>
{
    render(): React.ReactNode
    {
        const {image, onNotesRequested, onImageClicked, showDeleteAsset} = this.props;
        const transformations = new TransformationEx(image.assetTransformations ?? []);

        return (
            <div className="triage-image-tile">
                <GammaImage
                    src={image.path}
                    loading="lazy"
                    decoding="async"
                    gamma={transformations.brightness}
                    rotation={transformations.rotation}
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
                            buttonClassName="triage-triaged-button"
                            buttonAppearance="subtle"
                            imagePath={image.path}
                            onTriagedChanged={triaged => this.props.onTriagedChanged(image.assetId, triaged)}
                        />
                        <ImageNotes
                            image={image}
                            onNotesRequested={onNotesRequested}
                        />
                        <ImageTrash
                            imagePath={image.path}
                            trashed={image.trashed}
                            buttonAppearance="subtle"
                            buttonClassName="triage-trash-button"
                            onTrashRequested={() => this.props.onTrashRequested(image)}
                        />
                        {
                            showDeleteAsset &&
                            <ImageDelete
                                imagePath={image.path}
                                buttonClassName="triage-delete-button"
                                onDeleteRequested={() => this.props.onDeleteRequested(image)}
                            />
                        }
                    </div>
                </div>
                {image.notes && <span className="triage-notes-indicator" title="Has notes"/>}
            </div>
        );
    }
}