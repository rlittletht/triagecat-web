import * as React from "react";
import { IAppContext, TheAppContext } from "../Controller/AppContext";
import
{
    Spinner,
} from "@fluentui/react-components";

import { AssetEx } from "../Model/AssetEx";
import { EmptyAuthResult } from "../Model/AuthResult";
import { s_staticConfig } from "../StaticConfig";
import { ImageGridToolbar } from "./ImageGridToolbar";
import { ImageNotesDialog } from "./ImageNotesDialog";
import { ImageTile } from "./ImageTile";
import { ImageZoom } from "./ImageZoom";
import "../Styles/ImageGrid.css";
import { UserPreferences } from "../Model/UserPreferences";
import { UserAssetStatusFromUserIdAndAssetEx } from "../Model/UserAssetStatus";

interface State
{
    images: AssetEx[];
    triageFilter: "all" | "untriaged";
    userEmail?: string;
    viewingImage?: AssetEx;
    page: number;
    pageSize: number;
    tileSize: number;
    loading: boolean;
    error?: string;
    editingId?: string;
    draftNotes: string;
}

export interface ImageGridProps
{
    initialTileSize?: number;
    initialPageSize?: number;
    onImageClicked?: (image: AssetEx) => void;
}

/*----------------------------------------------------------------------------
    %%Class: ImageGrid
----------------------------------------------------------------------------*/
export class ImageGrid extends React.Component<ImageGridProps, State>
{
    declare context: IAppContext;
    static contextType = TheAppContext;

    private controller?: AbortController;
    private scrollAreaRef: React.RefObject<HTMLDivElement | null>;

    constructor(props: ImageGridProps)
    {
        super(props);
        this.scrollAreaRef = React.createRef<HTMLDivElement>();
        this.state = {
            images: [],
            triageFilter: "all",
            page: 1,
            pageSize: props.initialPageSize ?? 100,
            tileSize: props.initialTileSize ?? s_staticConfig.defaultTileSize,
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

    componentDidUpdate(_: ImageGridProps, prevState: State): void
    {
        if (prevState.page !== this.state.page)
            this.scrollAreaRef.current?.scrollTo({ top: 0, behavior: "auto" });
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
            const triaged = this.state.triageFilter === "untriaged" ? false : undefined;
            const images = await this.context.WebApi.Assets.QueryAssets(triaged);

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

    private updateAsset(baseAsset: AssetEx, updatedAsset: AssetEx): void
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

    private updateUserAssetStatus(baseAsset: AssetEx, triaged: boolean): void
    {
        const userId = this.context.authInfo.userId;
        if (userId === "")
            return;

        const updatedAsset = { ...baseAsset, triaged };

        this.setState(
            state => ({
                images: state.images.map(image => image.assetId === updatedAsset.assetId ? updatedAsset : image),
                viewingImage: state.viewingImage?.assetId === updatedAsset.assetId ? updatedAsset : state.viewingImage
            }));

        const baseUserAssetStatus = UserAssetStatusFromUserIdAndAssetEx(userId, baseAsset);
        const updatedUserAssetStatus = UserAssetStatusFromUserIdAndAssetEx(userId, updatedAsset);

        void this.context.WebApi.Assets.UpdateUserAssetStatus(baseUserAssetStatus, updatedUserAssetStatus);
    }

    private updateUserPreferences(updatedPreferences: { imagesPerPage?: number; tileSize?: number }): void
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
                this.updateStateFromUserPreferences(this.context.userPreferences, true);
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

            this.context.logError(`Failed to retrieve current user info: ${String(error)}`, 1000);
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

    updateStateFromUserPreferences(prefs: UserPreferences, resetPage: boolean)
    {
        const tileSizes = s_staticConfig.availableTileSizes;

        this.setState({
            pageSize: prefs.imagesPerPage > 0 ? prefs.imagesPerPage : this.state.pageSize,
            tileSize: prefs.tileSize > 0 && tileSizes.includes(prefs.tileSize) ? prefs.tileSize : this.state.tileSize,
            page: resetPage ? 1 : this.state.page
        });
    }

    private async onAuthChanged(): Promise<void>
    {
        this.syncAuthStateFromContext();

        this.updateStateFromUserPreferences(this.context.userPreferences, true);

        await this.loadManifest();
    }

    private isUnauthorizedError(error: unknown): boolean
    {
        const message = String(error).toLowerCase();
        return message.includes("401") || message.includes("unauthorized");
    }

    private onImageTileClicked(image: AssetEx): void
    {
        this.setState({ viewingImage: image });
        this.props.onImageClicked?.(image);
    }

    render(): React.ReactNode
    {
        const { images, triageFilter, page, pageSize, tileSize, loading, error, editingId, draftNotes, viewingImage } = this.state;
        const totalPages = Math.max(1, Math.ceil(images.length / pageSize));
        const visibleImages = images.slice((page - 1) * pageSize, page * pageSize);
        const viewingIndex = viewingImage ? visibleImages.findIndex(image => image.assetId === viewingImage.assetId) : -1;
        return (
            <div className="triage-container">
                <ImageGridToolbar
                    page={page}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    tileSize={tileSize}
                    triageFilter={triageFilter}
                    userEmail={this.state.userEmail}
                    showAddAssets={this.context.authInfo.showAddAssets}
                    tileSizes={s_staticConfig.availableTileSizes}
                    onPreviousPage={() => this.setState({ page: page - 1 })}
                    onNextPage={() => this.setState({ page: page + 1 })}
                    onAuthChanged={() => void this.onAuthChanged()}
                    onAssetsAdded={() => void this.loadManifest()}
                    onRefresh={() => void this.loadManifest()}
                    onTileSizeChanged={updatedTileSize =>
                    {
                        this.setState({ tileSize: updatedTileSize });
                        this.updateUserPreferences({ tileSize: updatedTileSize });
                    }}
                    onPageSizeChanged={updatedPageSize =>
                    {
                        this.setState({ pageSize: updatedPageSize, page: 1 });
                        this.updateUserPreferences({ imagesPerPage: updatedPageSize });
                    }}
                    onTriageFilterChanged={filter =>
                    {
                        this.setState({ triageFilter: filter, page: 1 }, () =>
                        {
                            void this.loadManifest();
                        });
                    }}
                />
                <div ref={this.scrollAreaRef} className="triage-scroll-area" >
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
                                            onTriagedChanged={(id, triaged) =>
                                            {
                                                const baseAsset = this.state.images.find(image => image.assetId === id);
                                                if (!baseAsset)
                                                    return;

                                                this.updateUserAssetStatus(baseAsset, triaged);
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