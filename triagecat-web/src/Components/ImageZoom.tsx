import * as React from "react";
import { AssetEx } from "../Model/AssetEx";
import { DismissRegular, FastForwardRegular, RewindRegular } from "@fluentui/react-icons";
import
{
    Button,
    Dialog,
    DialogBody,
    DialogContent,
    DialogSurface,
    Slider,
    Text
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

interface ImageZoomState
{
    rotateImage180: boolean;
    brightnessGamma: number;
}

/*----------------------------------------------------------------------------
    %%Class: ImageZoom
----------------------------------------------------------------------------*/
export class ImageZoom extends React.Component<ImageZoomProps, ImageZoomState>
{
    private GetLeafFileName(path: string): string
    {
        const normalizedPath = path.split(/[?#]/)[0];
        const segments = normalizedPath.split(/[\\/]/);
        return segments[segments.length - 1] || path;
    }

    constructor(props: ImageZoomProps)
    {
        super(props);
        this.state = {
            rotateImage180: false,
            brightnessGamma: 1
        };
    }

    componentDidUpdate(prevProps: ImageZoomProps): void
    {
        const previousImageId = prevProps.image?.assetId;
        const currentImageId = this.props.image?.assetId;

        if (previousImageId !== currentImageId && (this.state.rotateImage180 || this.state.brightnessGamma !== 1))
            this.setState({ rotateImage180: false, brightnessGamma: 1 });
    }

    render(): React.ReactNode
    {
        const { image, onDismiss, onPriorityChanged, onNotesRequested, onTrashRequested, canGoPrevious, canGoNext, onPrevious, onNext } = this.props;
        const { rotateImage180, brightnessGamma } = this.state;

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
                                        <Text className="triage-image-viewer-filename">{this.GetLeafFileName(image.path)}</Text>
                                        <img
                                            src={image.path}
                                            className="triage-image-viewer-image"
                                            alt={image.path}
                                            style={{
                                                transform: rotateImage180 ? "rotate(180deg)" : undefined,
                                                filter: `brightness(${brightnessGamma})`
                                            }}
                                        />
                                        <div className="triage-image-viewer-controls">
                                            <ImagePriority
                                                tilesize={320}
                                                imagePath={image.path}
                                                priority={image.priority}
                                                onPriorityChanged={priority => onPriorityChanged(image.assetId, priority)}
                                            />
                                            <div className="triage-image-viewer-brightness">
                                                <Text style={{ color: "white" }}>Brightness</Text>
                                                <Slider
                                                    min={50}
                                                    max={300}
                                                    step={5}
                                                    value={Math.round(brightnessGamma * 100)}
                                                    onChange={(_, data) => this.setState({ brightnessGamma: data.value / 100 })}
                                                    aria-label="Image brightness"
                                                />
                                            </div>
                                            <div className="triage-image-viewer-actions">
                                                <Button
                                                    size="small"
                                                    appearance="subtle"
                                                    className="triage-image-viewer-rotate"
                                                    onClick={() => this.setState({ rotateImage180: !rotateImage180 })}>
                                                    Rotate image
                                                </Button>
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
