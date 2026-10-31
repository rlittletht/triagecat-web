import * as React from "react";
import { IAppContext, TheAppContext } from "../Controller/AppContext";
import
{
    Button,
    Slider,
    Spinner,
    Text
} from "@fluentui/react-components";

import { Asset } from "../Model/Asset";
import { EmptyAuthResult } from "../Model/AuthResult";
import { s_staticConfig } from "../StaticConfig";
import { AddAssets } from "./AddAssets";
import { AuthInfo } from "./AuthInfo";
import { GridSettings } from "./GridSettings";
import { ImageNotesDialog } from "./ImageNotesDialog";
import { ImageTile } from "./ImageTile";
import { ImageZoom } from "./ImageZoom";
import "../Styles/ImageGrid.css";

interface State
{
    images: Asset[];
    userEmail?: string;
    viewingImage?: Asset;
    page: number;
    pageSize: number;
    tileSize: number;
    visibleRows: number;
    loading: boolean;
    error?: string;
    editingId?: string;
    draftNotes: string;
}

const GAP = 10;

export interface ImageGridProps
{
    initialTileSize?: number;
    initialVisibleRows?: number;
    initialPageSize?: number;
    onImageClicked?: (image: Asset) => void;
}

/*----------------------------------------------------------------------------
    %%Class: ImageGrid
----------------------------------------------------------------------------*/
export class ImageGrid extends React.Component<ImageGridProps, State>
{
    declare context: IAppContext;
    static contextType = TheAppContext;

    private controller?: AbortController;

    constructor(props: ImageGridProps)
    {
        super(props);
        this.state = {
            images: [],
            page: 1,
            pageSize: props.initialPageSize ?? 100,
            tileSize: props.initialTileSize ?? s_staticConfig.defaultTileSize,
            visibleRows: props.initialVisibleRows ?? 4,
            loading: true,
            draftNotes: ""
        };
    }

    /*----------------------------------------------------------------------------
        %%Function: componentDidMount
        %%Qualified: ImageGrid.componentDidMount
    ----------------------------------------------------------------------------*/
    componentDidMount(): void
    {
        this.applyTileSizePreference(this.context.userPreferences.tileSize);
        void this.loadManifest();
        void this.loadCurrentUser();
    }

    /*----------------------------------------------------------------------------
        %%Function: componentWillUnmount
        %%Qualified: ImageGrid.componentWillUnmount
    ----------------------------------------------------------------------------*/
    componentWillUnmount(): void
    {
        this.controller?.abort();
    }

    /*----------------------------------------------------------------------------
        %%Function: loadManifest
        %%Qualified: ImageGrid.loadManifest
    ----------------------------------------------------------------------------*/
    private async loadManifest(): Promise<void>
    {
        this.controller?.abort();
        const controller = new AbortController();
        this.controller = controller;

        this.setState({ loading: true, error: undefined });

        try
        {
            const images = await this.context.WebApi.Assets.GetAllAssets();

            if (!Array.isArray(images))
                throw new Error("Expected an array of images");

            if (!controller.signal.aborted)
                this.setState({ images, loading: false, page: 1 });
        }
        catch (error)
        {
            if (!controller.signal.aborted)
                this.setState({ loading: false, error: String(error) });
        }
    }

    private updateAsset(baseAsset: Asset, updatedAsset: Asset): void
    {
        if (baseAsset.assetId !== updatedAsset.assetId)
            throw new Error("Asset IDs do not match in update");

        this.setState(
            state => ({
                images: state.images.map(image => image.assetId === updatedAsset.assetId ? updatedAsset : image),
                viewingImage: state.viewingImage?.assetId === updatedAsset.assetId ? updatedAsset : state.viewingImage
            }));

        void this.context.WebApi.Assets.UpdateAsset(baseAsset, updatedAsset);
    }

    private updateUserPreferences(updatedPreferences: { visibleRows?: number; imagesPerPage?: number; tileSize?: number }): void
    {
        const basePreferences = this.context.userPreferences;
        const mergedPreferences = {
            ...basePreferences,
            ...updatedPreferences
        };

        this.context.userPreferences = mergedPreferences;

        if (!this.context.isAuthenticated)
            return;

        void this.context.WebApi.Users.UpdateUserPreferences(basePreferences, mergedPreferences);
    }

    //private async persistUpdate(id: string, patch: Partial<Asset>): Promise<void>
    //{
    //    try
    //    {
    //        const response = await fetch(
    //            this.props.updateUrl!,
    //            {
    //                method: "PATCH",
    //                headers: { "Content-Type": "application/json" },
    //                body: JSON.stringify({ id, ...patch })
    //            });
    //        if (!response.ok)
    //            throw new Error(`HTTP ${response.status}`);
    //    }
    //    catch (error)
    //    {
    //        // Replace with your application's toast/error handling and retry policy.
    //        console.error("Could not save image metadata:", error);
    //    }
    //}

    private async loadCurrentUser(): Promise<void>
    {
        try
        {
            const authResult = await this.context.WebApi.Auth.GetAuthInfo();
            this.context.authInfo = authResult;

            if (authResult.userId !== "")
            {
                const preferences = await this.context.WebApi.Users.GetUserPreferences(authResult.userId);
                this.context.userPreferences = preferences;
                this.applyTileSizePreference(preferences.tileSize);
            }

            this.syncAuthStateFromContext();
        }
        catch (error)
        {
            if (this.isUnauthorizedError(error))
            {
                this.context.authInfo = EmptyAuthResult;
                this.syncAuthStateFromContext();
                return;
            }

            this.context.logError(`Failed to retrieve current user info: ${String(error)}`);
        }
    }

    private applyTileSizePreference(tileSize: number): void
    {
        const tileSizes = s_staticConfig.availableTileSizes;

        if (tileSize > 0 && tileSizes.includes(tileSize))
            this.setState({ tileSize });
    }

    private syncAuthStateFromContext(): void
    {
        const authInfo = this.context.authInfo;
        this.setState({ userEmail: authInfo.email === "" ? undefined : authInfo.email });
    }

    private async onAuthChanged(): Promise<void>
    {
        this.syncAuthStateFromContext();
        const { visibleRows, imagesPerPage, tileSize } = this.context.userPreferences;
        const tileSizes = s_staticConfig.availableTileSizes;

        this.setState({
            visibleRows: visibleRows > 0 ? visibleRows : this.state.visibleRows,
            pageSize: imagesPerPage > 0 ? imagesPerPage : this.state.pageSize,
            tileSize: tileSize > 0 && tileSizes.includes(tileSize) ? tileSize : this.state.tileSize,
            page: 1
        });

        await this.loadManifest();
    }

    private isUnauthorizedError(error: unknown): boolean
    {
        const message = String(error).toLowerCase();
        return message.includes("401") || message.includes("unauthorized");
    }

    private onImageTileClicked(image: Asset): void
    {
        this.setState({ viewingImage: image });
        this.props.onImageClicked?.(image);
    }

    private renderToolbar(totalPages: number): React.ReactNode
    {
        const { page, pageSize, tileSize, userEmail } = this.state;
        const tileSizes = s_staticConfig.availableTileSizes;
        const tileSizeIndex = Math.max(0, tileSizes.indexOf(tileSize));

        return (
            <div className="triage-toolbar">
                <div className="triage-navigation">
                    <Button disabled={page === 1} onClick={() => this.setState({ page: page - 1 })}>Previous</Button>
                    <Text>Page {page} of {totalPages}</Text>
                    <Button disabled={page >= totalPages} onClick={() => this.setState({ page: page + 1 })}>Next</Button>
                </div>
                <div className="triage-auth-info">
                    <AuthInfo userEmail={userEmail} onAuthChanged={() => void this.onAuthChanged()}/>
                </div>
                <div className="triage-options">
                    {this.context.authInfo.showAddAssets
                        ? <AddAssets onAssetsAdded={() => void this.loadManifest()}/>
                        : null}
                    <Text>Tile size</Text>
                    <div style={{ minWidth: "180px" }}>
                        <Slider
                            min={0}
                            max={tileSizes.length - 1}
                            step={1}
                            value={tileSizeIndex}
                            onChange={(_, data) =>
                            {
                                const updatedTileSize = tileSizes[data.value];
                                this.setState({ tileSize: updatedTileSize });
                                this.updateUserPreferences({ tileSize: updatedTileSize });
                            }}
                            aria-label="Tile size"
                        />
                        <Text>{tileSize}px</Text>
                    </div>
                    <GridSettings
                        visibleRows={this.state.visibleRows}
                        pageSize={pageSize}
                        onVisibleRowsChanged={visibleRows =>
                        {
                            this.setState({ visibleRows });
                            this.updateUserPreferences({ visibleRows });
                        }}
                        onPageSizeChanged={pageSizeNew =>
                        {
                            this.setState({ pageSize: pageSizeNew, page: 1 });
                            this.updateUserPreferences({ imagesPerPage: pageSizeNew });
                        }}
                    />
                </div>
            </div>
        );
    }

    render(): React.ReactNode
    {
        const { images, page, pageSize, tileSize, visibleRows, loading, error, editingId, draftNotes, viewingImage } = this.state;
        const totalPages = Math.max(1, Math.ceil(images.length / pageSize));
        const visibleImages = images.slice((page - 1) * pageSize, page * pageSize);
        const viewingIndex = viewingImage ? visibleImages.findIndex(image => image.assetId === viewingImage.assetId) : -1;
        const viewportHeight = visibleRows * tileSize + (visibleRows - 1) * GAP;
        return (
            <div className="triage-container">
                {this.renderToolbar(totalPages)}
                <div className="triage-scroll-area" style={{ height: viewportHeight }}>
                    {loading
                         ? <div className="triage-status">
                               <Spinner label="Loading image manifest..."/>
                           </div>
                         : error
                           ? <div className="triage-status" role="alert">{error}</div>
                           : <div className="triage-image-grid" style={{
                                gridTemplateColumns: `repeat(auto-fill, minmax(${tileSize}px, 1fr))`,
                                gridAutoRows: `${tileSize}px`
                            }}>
                                 {
                                    visibleImages.map(
                                    image => (
                                        <ImageTile
                                            key={image.assetId}
                                            image={image}
                                            tilesize={tileSize}
                                            onRatingChanged={(id, priority) =>
                                            {
                                                const baseAsset = this.state.images.find(image => image.assetId === id);
                                                if (!baseAsset)
                                                    return;

                                                this.updateAsset(baseAsset, { ...baseAsset, priority });
                                            }}
                                            onNotesRequested={selected => this.setState({ editingId: selected.assetId, draftNotes: selected.notes ?? "" })}
                                            onImageClicked={selectedImage => this.onImageTileClicked(selectedImage)}/>
                                            ))
                                }
                             </div>}
                </div>
                <ImageZoom
                    image={viewingImage}
                    onDismiss={() => this.setState({ viewingImage: undefined })}
                    canGoPrevious={viewingIndex > 0}
                    canGoNext={viewingIndex >= 0 && viewingIndex < visibleImages.length - 1}
                    onPrevious={() =>
                    {
                        if (viewingIndex > 0)
                            this.setState({ viewingImage: visibleImages[viewingIndex - 1] });
                    }}
                    onNext={() =>
                    {
                        if (viewingIndex >= 0 && viewingIndex < visibleImages.length - 1)
                            this.setState({ viewingImage: visibleImages[viewingIndex + 1] });
                    }}
                    onPriorityChanged={(id, priority) =>
                    {
                        const baseAsset = this.state.images.find(image => image.assetId === id);
                        if (!baseAsset)
                            return;

                        this.updateAsset(baseAsset, { ...baseAsset, priority });
                    }}
                    onNotesRequested={selected => this.setState({ editingId: selected.assetId, draftNotes: selected.notes ?? "" })}
                />
                <ImageNotesDialog
                    open={editingId !== undefined}
                    notes={draftNotes}
                    onNotesChanged={notes => this.setState({ draftNotes: notes })}
                    onCancel={() => this.setState({ editingId: undefined })}
                    onSave={() =>
                    {
                        if (editingId !== undefined)
                        {
                            const baseAsset = this.state.images.find(image => image.assetId === editingId);
                            if (baseAsset)
                                this.updateAsset(baseAsset, { ...baseAsset, notes: draftNotes });
                        }
                        this.setState({ editingId: undefined });
                    }}/>
            </div>
        );
    }
}