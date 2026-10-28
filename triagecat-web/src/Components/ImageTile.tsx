import * as React from "react";
import { Button, Tooltip } from "@fluentui/react-components";
import { NoteRegular, StarFilled, StarRegular } from "@fluentui/react-icons";
import { Asset } from "../Model/Asset";

import "../Styles//ImageTile.css";

interface ImageTileProps
{
    image: Asset;
    onRatingChanged: (id: string, rating: number) => void;
    onNotesRequested: (image: Asset) => void;
    onImageClicked?: (image: Asset) => void;
}

export class ImageTile extends React.PureComponent<ImageTileProps>
{
    private renderStars(): React.ReactNode
    {
        const { image } = this.props;
        return (
            <div className="triage-tile-stars" aria-label={`Rating: ${image.priority} of 5`}>
                {[1, 2, 3, 4, 5].map(
                    value => (
                        <button
                            key={value}
                            type="button"
                            className="triage-star-button"
                            title={`${value} stars`}
                            aria-label={`Rate ${image.path} ${value} stars`}
                            onClick={event =>
                        {
                            event.stopPropagation();
                            this.props.onRatingChanged(image.assetId, image.priority === value ? 0 : value);
                        }}>
                            {value <= image.priority ? <StarFilled/> : <StarRegular/>}
                        </button>
                    ))}
            </div>
        );
    }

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
                    {this.renderStars()}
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
                {image.notes && <span className="triage-notes-indicator" title="Has notes"/>}
            </div>
        );
    }
}