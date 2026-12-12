import * as React from "react";
import { IAppContext, TheAppContext } from "../Controller/AppContext";
import { AssetEx } from "../Model/AssetEx";
import { AssetTransformationTypes } from "../Model/AssetTransformation";
import { DismissRegular, FastForwardRegular, RewindRegular } from "@fluentui/react-icons";
import
{
    Button,
    Dialog,
    DialogBody,
    DialogContent,
    DialogSurface
} from "@fluentui/react-components";
import { ImageBrightnessControl } from "./ImageBrightnessControl";
import { ImagePriority } from "./ImagePriority";
import { ImageNotes } from "./ImageNotes";
import { ImageRotateControl } from "./ImageRotateControl";
import { ImageDelete } from "./ImageDelete";
import { ImageTrash } from "./ImageTrash";
import { TransformationEx } from "../Model/TransformationEx";
import { GammaImage } from "./GammaImage";
import { TriageState } from "./TriageState";
import { ImageZoomHeader } from "./ImageZoomHeader";

export interface ImageZoomProps
{
    image?: AssetEx;
    onDismiss: () => void;
    onPriorityChanged: (id: string, priority: number) => void;
    onNotesRequested: (image: AssetEx) => void;
    onTrashRequested: (image: AssetEx) => void;
    onDeleteRequested: (image: AssetEx) => void;
    showDeleteAsset: boolean;
    onTriagedChanged: (id: string, triaged: boolean) => void;
    canGoPrevious: boolean;
    canGoNext: boolean;
    onPrevious: () => void;
    onNext: () => void;
}

interface ImageZoomState
{
    transformations: TransformationEx;
}

/*----------------------------------------------------------------------------
    %%Class: ImageZoom
----------------------------------------------------------------------------*/
export class ImageZoom extends React.Component<ImageZoomProps, ImageZoomState>
{
    declare context: IAppContext;
    static contextType = TheAppContext;

    private GetLeafFileName(path: string): string
    {
        const normalizedPath = path.split(/[?#]/)[0];
        const segments = normalizedPath.split(/[\\/]/);
        return segments[segments.length - 1] || path;
    }

    private setAssetTransformation(image: AssetEx, transformation: string, value: string): void
    {
        void this.context.WebApi.AssetTransformations.SetAssetTransformation(
            {
                id: image.assetId,
                transformation,
                value
            });
    }

    private commitPendingTransformations(): void
    {
        const { image } = this.props;
        if (!image)
            return;

        const baseTransformations = new TransformationEx(image.assetTransformations ?? []);
        const currentTransformations = this.state.transformations;

        if (currentTransformations.rotation !== baseTransformations.rotation)
            this.setAssetTransformation(image, AssetTransformationTypes.Rotate, String(currentTransformations.rotation));

        if (currentTransformations.brightness !== baseTransformations.brightness)
            this.setAssetTransformation(image, AssetTransformationTypes.BrightnessGamma, String(currentTransformations.brightness));

        image.assetTransformations = currentTransformations.GetAssetTransformations(image.assetId);
    }

    private resetTransformations(): void
    {
        this.setState({ transformations: new TransformationEx(this.props.image?.assetTransformations ?? []) });
    }

    private navigateAway(onNavigate: () => void): void
    {
        this.commitPendingTransformations();
        this.resetTransformations();
        onNavigate();
    }

    private onDialogKeyDown(ev: React.KeyboardEvent<HTMLDivElement>): void
    {
        const { canGoPrevious, canGoNext, onPrevious, onNext } = this.props;
        const key = ev.key.toLowerCase();

        if (ev.key === "ArrowLeft" || key === "p")
        {
            if (!canGoPrevious)
                return;

            ev.preventDefault();
            this.navigateAway(onPrevious);
            return;
        }

        if (ev.key === "ArrowRight" || key === "n")
        {
            if (!canGoNext)
                return;

            ev.preventDefault();
            this.navigateAway(onNext);
        }
    }

    constructor(props: ImageZoomProps)
    {
        super(props);
        this.state = {
            transformations: new TransformationEx(props.image?.assetTransformations ?? [])
        };
    }

    componentDidUpdate(prevProps: ImageZoomProps): void
    {
        const previousImageId = prevProps.image?.assetId;
        const currentImageId = this.props.image?.assetId;

        if (previousImageId !== currentImageId)
            this.setState({ transformations: new TransformationEx(this.props.image?.assetTransformations ?? []) });
    }

    render(): React.ReactNode
    {
        const { image, onDismiss, onPriorityChanged, onNotesRequested, onTrashRequested, onDeleteRequested, showDeleteAsset, canGoPrevious, canGoNext, onPrevious, onNext } = this.props;
        const { transformations } = this.state;

        return (
            <Dialog open={image !== undefined} onOpenChange={(_, data) =>
            {
                if (!data.open)
                    this.navigateAway(onDismiss);
            }}>
                <DialogSurface
                    className="triage-image-viewer-surface"
                    style={{ width: "90vw", maxWidth: "90vw", height: "90vh", maxHeight: "90vh" }}
                    onKeyDown={(ev) => this.onDialogKeyDown(ev)}
                >
                    <DialogBody className="triage-image-viewer-body">
                        <Button
                            size="small"
                            appearance="secondary"
                            className="triage-image-viewer-close"
                            aria-label="Close image viewer"
                            onClick={() => this.navigateAway(onDismiss)}
                            icon={<DismissRegular/>}
                        />
                        <Button
                            appearance="secondary"
                            className="triage-image-viewer-previous"
                            aria-label="Previous image"
                            disabled={!canGoPrevious}
                            onClick={() => this.navigateAway(onPrevious)}
                            icon={<RewindRegular/>}
                        />
                        <Button
                            appearance="secondary"
                            className="triage-image-viewer-next"
                            aria-label="Next image"
                            disabled={!canGoNext}
                            onClick={() => this.navigateAway(onNext)}
                            icon={<FastForwardRegular/>}
                        />
                        <DialogContent className="triage-image-viewer-content">
                            {
                                image
                                    ? <>
                                        <ImageZoomHeader assetName={this.GetLeafFileName(image.path)} notes={image.notes} />
                                        <GammaImage
                                            src={image.path}
                                            className="triage-image-viewer-image"
                                            alt={image.path}
                                            gamma={transformations.brightness}
                                            rotation={transformations.rotation}
                                        />
                                        <div className="triage-image-viewer-controls">
                                            <ImagePriority
                                                tilesize={320}
                                                imagePath={image.path}
                                                priority={image.priority}
                                                onPriorityChanged={priority => onPriorityChanged(image.assetId, priority)}
                                            />
                                            <ImageBrightnessControl
                                                brightnessGamma={transformations.brightness}
                                                onBrightnessChanged={updatedBrightnessGamma =>
                                                {
                                                    const newTransformations = this.state.transformations.SetBrightness(updatedBrightnessGamma);
                                                    this.setState({ transformations: newTransformations });
                                                }}
                                            />
                                            <div className="triage-image-viewer-actions">
                                                <ImageRotateControl
                                                    rotate={270}
                                                    onRotateChanged={deltaRotate =>
                                                    {
                                                        const newRotate = (this.state.transformations.rotation + deltaRotate) % 360;
                                                        const newTransformations = this.state.transformations.SetRotation(newRotate);
                                                        this.setState({ transformations: newTransformations });
                                                    }}
                                                />
                                                <ImageRotateControl
                                                    rotate={180}
                                                    onRotateChanged={deltaRotate =>
                                                    {
                                                        const newRotate = (this.state.transformations.rotation + deltaRotate) % 360;
                                                        const newTransformations = this.state.transformations.SetRotation(newRotate);
                                                        this.setState({ transformations: newTransformations });
                                                    }}/>
                                                <ImageRotateControl
                                                    rotate={90}
                                                    onRotateChanged={deltaRotate =>
                                                    {
                                                        const newRotate = (this.state.transformations.rotation + deltaRotate) % 360;
                                                        const newTransformations = this.state.transformations.SetRotation(newRotate);
                                                        this.setState({ transformations: newTransformations });
                                                    }}/>
                                                <TriageState
                                                    triaged={image.triaged}
                                                    buttonClassName="triage-triaged-button"
                                                    buttonAppearance="subtle"
                                                    imagePath={image.path}
                                                    onTriagedChanged={triaged => this.props.onTriagedChanged(image.assetId, triaged)}/>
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
                                                {
                                                    showDeleteAsset &&
                                                    <ImageDelete
                                                        imagePath={image.path}
                                                        buttonClassName="triage-delete-button"
                                                        onDeleteRequested={() => onDeleteRequested(image)}
                                                    />
                                                }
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
