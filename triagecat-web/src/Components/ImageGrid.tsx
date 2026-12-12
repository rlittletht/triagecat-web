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
import { AssetStatusFilterValue } from "./AssetStatusFilter";
import "../Styles/ImageGrid.css";
import { UserPreferences } from "../Model/UserPreferences";
import { UserAssetStatusFromUserIdAndAssetEx } from "../Model/UserAssetStatus";

interface State
{
    images: AssetEx[];
    assetGroupNames: string[];
    selectedAssetGroupName?: string;
    triageFilter: TriageFilter;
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

type TriageFilter = AssetStatusFilterValue;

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
            assetGroupNames: [],
            selectedAssetGroupName: undefined,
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
        this.doLoadAll();
    }

    async doLoadAll(): Promise<void>
    {
        await this.applyTileSizePreference(this.context.userPreferences.tileSize);
        await this.loadCurrentUser();
        await this.loadManifest();
        await this.loadAssetGroups();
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

//    private async reloadEverything(): Promise<void>
//    {
//        await this.loadCurrentUser();
//        await this.loadManifest();
//        await this.loadAssetGroups();
//    }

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
            const trashed = this.state.triageFilter === "trashed" ? true : undefined;
            const assetGroupName = this.state.selectedAssetGroupName;

            const images = await this.context.WebApi.Assets.QueryAssets(triaged, trashed, assetGroupName);

            if (!Array.isArray(images))
                throw new Error("Expected an array of images");

            const filteredImages = this.state.triageFilter === "trashed" ? images.filter(image => image.trashed) : images;

            if (!controller.signal.aborted)
                this.setState({ images: filteredImages, loading: false, page: 1 });
        }
        catch (error)
        {
            if (!controller.signal.aborted)
                this.setState({ loading: false, error: String(error) });
        }
    }

    private async loadAssetGroups(): Promise<void>
    {
        try
        {
            const assetGroups = await this.context.WebApi.AssetGroups.GetAllAssetGroups();

            if (!Array.isArray(assetGroups))
                throw new Error("Expected an array of asset groups");

            const assetGroupNames = [...new Set(
                assetGroups
                    .map(assetGroup => assetGroup.name.trim())
                    .filter(name => name !== ""))];

            this.setState(state =>
            {
                const selectedAssetGroupName = state.selectedAssetGroupName;
                if (selectedAssetGroupName !== undefined
                    && selectedAssetGroupName !== ""
                    && !assetGroupNames.includes(selectedAssetGroupName))
                {
                    return {
                        assetGroupNames,
                        selectedAssetGroupName: undefined
                    };
                }

                return { assetGroupNames };
            });
        }
        catch (error)
        {
            this.context.logError(`Failed to retrieve asset groups: ${String(error)}`, 1000);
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

    private persistUserAssetStatus(baseAsset: AssetEx, updatedAsset: AssetEx): void
    {
        const userId = this.context.authInfo.userId;
        if (userId === "")
            return;

        const baseUserAssetStatus = UserAssetStatusFromUserIdAndAssetEx(userId, baseAsset);
        const updatedUserAssetStatus = UserAssetStatusFromUserIdAndAssetEx(userId, updatedAsset);

        void this.context.WebApi.Assets.UpdateUserAssetStatus(baseUserAssetStatus, updatedUserAssetStatus);
    }

    private updateAssetPriority(baseAsset: AssetEx, priority: number): void
    {
        const shouldAutoTriage = baseAsset.priority === 0 && priority !== 0;
        const updatedAsset = {
            ...baseAsset,
            priority,
            triaged: shouldAutoTriage ? true : baseAsset.triaged
        };

        this.updateAsset(baseAsset, updatedAsset);

        if (shouldAutoTriage && !baseAsset.triaged)
            this.persistUserAssetStatus(baseAsset, updatedAsset);
    }

    private async deleteAsset(baseAsset: AssetEx): Promise<boolean>
    {
        if (!window.confirm("Are you sure you want to permanently delete this asset?"))
            return false;

        const deletedCount = await this.context.WebApi.Assets.DeleteAsset(baseAsset.assetId);
        if (deletedCount <= 0)
            return false;

        this.setState(state =>
        {
            const images = state.images.filter(image => image.assetId !== baseAsset.assetId);
            const totalPages = Math.max(1, Math.ceil(images.length / state.pageSize));
            const page = Math.min(state.page, totalPages);
            const isEditingRemovedImage = state.editingId === baseAsset.assetId;

            return {
                images,
                viewingImage: state.viewingImage?.assetId === baseAsset.assetId ? undefined : state.viewingImage,
                editingId: isEditingRemovedImage ? undefined : state.editingId,
                draftNotes: isEditingRemovedImage ? "" : state.draftNotes,
                page
            };
        });

        return true;
    }


    //return true if we should move away from this item
    private trashAsset(baseAsset: AssetEx): boolean
    {
        const updatedAsset = { ...baseAsset, trashed: !baseAsset.trashed, triaged: true };
        let moveAway = false;

        if (baseAsset.trashed == false)
        {
            moveAway = true;
            this.setState(
                state =>
                {
                    const images = state.images.filter(image => image.assetId !== baseAsset.assetId);
                    const totalPages = Math.max(1, Math.ceil(images.length / state.pageSize));
                    const page = Math.min(state.page, totalPages);
                    const isEditingRemovedImage = state.editingId === baseAsset.assetId;

                    return {
                        images,
                        viewingImage: state.viewingImage?.assetId === baseAsset.assetId ? undefined : state.viewingImage,
                        editingId: isEditingRemovedImage ? undefined : state.editingId,
                        draftNotes: isEditingRemovedImage ? "" : state.draftNotes,
                        page
                    };
                });
            void this.context.WebApi.Assets.UpdateAsset(baseAsset, updatedAsset);
        }
        else
            this.updateAsset(baseAsset, updatedAsset);
        this.persistUserAssetStatus(baseAsset, updatedAsset);
        return moveAway;
    }

    private updateUserAssetStatus(baseAsset: AssetEx, triaged: boolean): void
    {
        const updatedAsset = { ...baseAsset, triaged };

        this.setState(
            state => ({
                images: state.images.map(image => image.assetId === updatedAsset.assetId ? updatedAsset : image),
                viewingImage: state.viewingImage?.assetId === updatedAsset.assetId ? updatedAsset : state.viewingImage
            }));

        this.persistUserAssetStatus(baseAsset, updatedAsset);
    }

    private updateUserPreferences(updatedPreferences: { imagesPerPage?: number; tileSize?: number; defaultFilter?: string }): void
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

    private triageFilterFromDefaultFilter(defaultFilter: string): TriageFilter
    {
        return defaultFilter === "untriaged" ? "untriaged" : defaultFilter === "trashed" ? "trashed" : "all";
    }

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
                this.updateStateFromUserPreferences(
                    this.context.userPreferences,
                    true,
                    () =>
                    {
                        void this.loadManifest();
                    });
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

    updateStateFromUserPreferences(prefs: UserPreferences, resetPage: boolean, onComplete?: () => void)
    {
        const tileSizes = s_staticConfig.availableTileSizes;

        this.setState(
            {
                pageSize: prefs.imagesPerPage > 0 ? prefs.imagesPerPage : this.state.pageSize,
                tileSize: prefs.tileSize > 0 && tileSizes.includes(prefs.tileSize) ? prefs.tileSize : this.state.tileSize,
                triageFilter: this.triageFilterFromDefaultFilter(prefs.defaultFilter),
                page: resetPage ? 1 : this.state.page
            },
            onComplete);
    }

    private async onAuthChanged(): Promise<void>
    {
        this.syncAuthStateFromContext();

        this.updateStateFromUserPreferences(this.context.userPreferences, true);

        await this.loadAssetGroups();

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
        const { images, assetGroupNames, selectedAssetGroupName, triageFilter, page, pageSize, tileSize, loading, error, editingId, draftNotes, viewingImage } = this.state;
        const totalPages = Math.max(1, Math.ceil(images.length / pageSize));
        const visibleImages = images.slice((page - 1) * pageSize, page * pageSize);
        const viewingIndex = viewingImage ? visibleImages.findIndex(image => image.assetId === viewingImage.assetId) : -1;

        const onNext = () =>
        {
            if (viewingIndex >= 0 && viewingIndex < visibleImages.length - 1)
                this.setState({ viewingImage: visibleImages[viewingIndex + 1] });
        };

        const onPrevious = () =>
        {
            if (viewingIndex > 0)
                this.setState({ viewingImage: visibleImages[viewingIndex - 1] });
        };

        const onTileSizeChanged = (updatedTileSize: number) =>
        {
            this.setState({ tileSize: updatedTileSize });
            this.updateUserPreferences({ tileSize: updatedTileSize });
        };

        const onTriageFilterChanged = (filter: TriageFilter) =>
        {
            this.setState(
                { triageFilter: filter, page: 1 },
                () =>
                {
                    this.updateUserPreferences({ defaultFilter: filter });
                    void this.loadManifest();
                });
        };

        const onAssetGroupChanged = (assetGroupName?: string) =>
        {
            this.setState({ selectedAssetGroupName: assetGroupName, page: 1 }, () =>
            {
                void this.loadManifest();
            });
        };

        const onPriorityChanged = (id: string, priority: number) =>
        {
            const baseAsset = this.state.images.find(image => image.assetId === id);
            if (!baseAsset)
                return;

            this.updateAssetPriority(baseAsset, priority);
        };

        const onPageSizeChanged = (updatedPageSize: number) =>
        {
            this.setState({ pageSize: updatedPageSize, page: 1 });
            this.updateUserPreferences({ imagesPerPage: updatedPageSize });
        };

        const onRatingChanged = (id: string, priority: number) =>
        {
            const baseAsset = this.state.images.find(image => image.assetId === id);
            if (!baseAsset)
                return;

            this.updateAssetPriority(baseAsset, priority);
        };

        const onTriageChanged = (id: string, triaged: boolean) =>
        {
            const baseAsset = this.state.images.find(image => image.assetId === id);
            if (!baseAsset)
                return;

            this.updateUserAssetStatus(baseAsset, triaged);
        };

        const canGoPrevious = viewingIndex > 0;
        const canGoNext = viewingIndex >= 0 && viewingIndex < visibleImages.length - 1;

        const onZoomTrashRequested = (selected: AssetEx) =>
        {
            if (this.trashAsset(selected))
            {
                if (canGoNext)
                    onNext();
                else if (canGoPrevious)
                    onPrevious();
            }
        }

        const onZoomDeleteRequested = async (selected: AssetEx) =>
        {
            const deleted = await this.deleteAsset(selected);
            if (deleted && canGoNext)
                onNext();
        }

        return (
            <div className="triage-container">
                <ImageGridToolbar
                    page={page}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    tileSize={tileSize}
                    triageFilter={triageFilter}
                    assetGroupNames={assetGroupNames}
                    selectedAssetGroupName={selectedAssetGroupName}
                    userEmail={this.state.userEmail}
                    showAddAssets={this.context.authInfo.showAddAssets}
                    tileSizes={s_staticConfig.availableTileSizes}
                    onPreviousPage={() => this.setState({ page: page - 1 })}
                    onNextPage={() => this.setState({ page: page + 1 })}
                    onAuthChanged={() => void this.onAuthChanged()}
                    onAssetsAdded={() =>
                    {
                        void this.loadAssetGroups();
                        void this.loadManifest();
                    }}
                    onRefresh={() =>
                    {
                        void this.loadAssetGroups();
                        void this.loadManifest();
                    }}
                    onAssetGroupChanged={onAssetGroupChanged}
                    onTileSizeChanged={onTileSizeChanged}
                    onPageSizeChanged={onPageSizeChanged}
                    onTriageFilterChanged={onTriageFilterChanged}/>
                <div ref={this.scrollAreaRef} className="triage-scroll-area">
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
                                            showDeleteAsset={this.context.authInfo.showDeleteAsset}
                                            onRatingChanged={onRatingChanged}
                                            onTriagedChanged={onTriageChanged}
                                            onTrashRequested={selected => this.trashAsset(selected)}
                                            onDeleteRequested={selected => void this.deleteAsset(selected)}
                                            onNotesRequested={selected => this.setState({ editingId: selected.assetId, draftNotes: selected.notes ?? "" })}
                                            onImageClicked={selectedImage => this.onImageTileClicked(selectedImage)}/>
                                            ))
                                }
                             </div>}
                </div>
                <ImageZoom
                    image={viewingImage}
                    onDismiss={() => this.setState({ viewingImage: undefined })}
                    canGoPrevious={canGoPrevious}
                    canGoNext={canGoNext}
                    onPrevious={onPrevious}
                    onNext={onNext}
                    showDeleteAsset={this.context.authInfo.showDeleteAsset}
                    onPriorityChanged={onPriorityChanged}
                    onTriagedChanged={onTriageChanged}
                    onNotesRequested={selected => this.setState({ editingId: selected.assetId, draftNotes: selected.notes ?? "" })}
                    onDeleteRequested={selected => void onZoomDeleteRequested(selected)}
                    onTrashRequested={onZoomTrashRequested}/>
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