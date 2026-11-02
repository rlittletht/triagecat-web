import * as React from "react";
import
{
    Button,
    Slider,
    Text
} from "@fluentui/react-components";
import { ArrowClockwiseRegular } from "@fluentui/react-icons";
import { AssetGroupFilter } from "./AssetGroupFilter";
import { AssetStatusFilter, AssetStatusFilterValue } from "./AssetStatusFilter";
import { AuthInfo } from "./AuthInfo";
import { GridSettings } from "./GridSettings";

export interface ImageGridToolbarProps
{
    page: number;
    totalPages: number;
    pageSize: number;
    tileSize: number;
    triageFilter: AssetStatusFilterValue;
    userEmail?: string;
    showAddAssets: boolean;
    assetGroupNames: string[];
    selectedAssetGroupName?: string;
    tileSizes: number[];
    onPreviousPage: () => void;
    onNextPage: () => void;
    onAuthChanged: () => void;
    onAssetsAdded: () => void;
    onRefresh: () => void;
    onAssetGroupChanged: (assetGroupName?: string) => void;
    onTileSizeChanged: (tileSize: number) => void;
    onPageSizeChanged: (pageSize: number) => void;
    onTriageFilterChanged: (filter: AssetStatusFilterValue) => void;
}

/*----------------------------------------------------------------------------
    %%Class: ImageGridToolbar
----------------------------------------------------------------------------*/
export class ImageGridToolbar extends React.Component<ImageGridToolbarProps>
{
    render(): React.ReactNode
    {
        const
        {
            page,
            totalPages,
            pageSize,
            tileSize,
            triageFilter,
            userEmail,
            showAddAssets,
            assetGroupNames,
            selectedAssetGroupName,
            tileSizes,
            onPreviousPage,
            onNextPage,
            onAuthChanged,
            onAssetsAdded,
            onRefresh,
            onAssetGroupChanged,
            onTileSizeChanged,
            onPageSizeChanged,
            onTriageFilterChanged
        } = this.props;

        const tileSizeIndex = Math.max(0, tileSizes.indexOf(tileSize));

        return (
            <div className="triage-toolbar-lines">
                <div className="triage-auth-info">
                    <AuthInfo userEmail={userEmail} onAuthChanged={onAuthChanged}/>
                </div>
                <div className="triage-toolbar">
                    <div className="triage-navigation">
                        <Button disabled={page === 1} onClick={onPreviousPage}>Previous</Button>
                        <Text>Page {page} of {totalPages}</Text>
                        <Button disabled={page >= totalPages} onClick={onNextPage}>Next</Button>
                    </div>
                    <div className="triage-filters">
                        <AssetStatusFilter value={triageFilter} onFilterChanged={onTriageFilterChanged}/>
                        <AssetGroupFilter
                            assetGroupNames={assetGroupNames}
                            selectedAssetGroupName={selectedAssetGroupName}
                            onAssetGroupChanged={onAssetGroupChanged}/>
                        <Button
                            appearance="secondary"
                            icon={<ArrowClockwiseRegular/>}
                            aria-label="Refresh"
                            onClick={onRefresh}/>
                    </div>
                    <div className="triage-options">
                        <Text>Tile size</Text>
                        <div style={{ minWidth: "180px" }}>
                            <Slider
                                min={0}
                                max={tileSizes.length - 1}
                                step={1}
                                value={tileSizeIndex}
                                onChange={(_, data) => onTileSizeChanged(tileSizes[data.value])}
                                aria-label="Tile size"/>
                            <Text>{tileSize}px</Text>
                        </div>
                        <GridSettings
                            pageSize={pageSize}
                            showAddAssets={showAddAssets}
                            onAssetsAdded={onAssetsAdded}
                            onPageSizeChanged={onPageSizeChanged}/>
                    </div>
                </div>
            </div>
        );
    }
}