import * as React from "react";
import { AssetEx } from "../Model/AssetEx";
import { DismissRegular, FastForwardRegular, RewindRegular } from "@fluentui/react-icons";
import
{
    Button,
    Dialog,
    DialogBody,
    DialogContent,
    DialogSurface
} from "@fluentui/react-components";
import { ImagePriority } from "./ImagePriority";
import { ImageNotes } from "./ImageNotes";
import { ImageTrash } from "./ImageTrash";

export interface ImageZoomProps
{
    image?: AssetEx;
    onDismiss: () => void;
    onPriorityChanged: (id: string, priority: number) => void;
    onNotesRequested: (image: AssetEx) => void;
    onTrashRequested: (image: AssetEx) => void;
    canGoPrevious: boolean;
    canGoNext: boolean;
    onPrevious: () => void;
    onNext: () => void;
}

/*----------------------------------------------------------------------------
    %%Class: ImageZoom
----------------------------------------------------------------------------*/
export class ImageZoom extends React.Component<ImageZoomProps>
{
    render(): React.ReactNode
    {
        const { image, onDismiss, onPriorityChanged, onNotesRequested, onTrashRequested, canGoPrevious, canGoNext, onPrevious, onNext } = this.props;

        return (
            <Dialog open={image !== undefined} onOpenChange={(_, data) =>
            {
                if (!data.open)
                    onDismiss();
            }}>
                <DialogSurface
                    className="triage-image-viewer-surface"
                    style={{ width: "90vw", maxWidth: "90vw", height: "90vh", maxHeight: "90vh" }}
                >
                    <DialogBody className="triage-image-viewer-body">
                        <Button
                            size="small"
                            appearance="secondary"
                            className="triage-image-viewer-close"
                            aria-label="Close image viewer"
                            onClick={onDismiss}
                            icon={<DismissRegular/>}
                        />
                        <Button
                            appearance="secondary"
                            className="triage-image-viewer-previous"
                            aria-label="Previous image"
                            disabled={!canGoPrevious}
                            onClick={onPrevious}
                            icon={<RewindRegular/>}
                        />
                        <Button
                            appearance="secondary"
                            className="triage-image-viewer-next"
                            aria-label="Next image"
                            disabled={!canGoNext}
                            onClick={onNext}
                            icon={<FastForwardRegular/>}
                        />
                        <DialogContent className="triage-image-viewer-content">
                            {
                                image
                                    ? <>
                                        <img src={image.path} className="triage-image-viewer-image" alt={image.path}/>
                                        <div className="triage-image-viewer-controls">
                                            <ImagePriority
                                                tilesize={320}
                                                imagePath={image.path}
                                                priority={image.priority}
                                                onPriorityChanged={priority => onPriorityChanged(image.assetId, priority)}
                                            />
                                            <div className="triage-image-viewer-actions">
                                                <ImageNotes
                                                    image={image}
                                                    onNotesRequested={onNotesRequested}
                                                />
                                                <ImageTrash
                                                    imagePath={image.path}
                                                    trashed={image.trashed}
                                                    buttonAppearance="subtle"
                                                    buttonClassName="triage-image-viewer-trash"
                                                    onTrashRequested={() => onTrashRequested(image)}
                                                />
                                            </div>
                                        </div>
                                    </>
                                    : null
                            }
                        </DialogContent>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        );
    }
}
