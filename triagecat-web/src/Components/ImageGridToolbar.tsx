import * as React from "react";
import
{
    Button,
    Slider,
    Text
} from "@fluentui/react-components";
import { AddAssets } from "./AddAssets";
import { AuthInfo } from "./AuthInfo";
import { GridSettings } from "./GridSettings";

export interface ImageGridToolbarProps
{
    page: number;
    totalPages: number;
    pageSize: number;
    tileSize: number;
    visibleRows: number;
    userEmail?: string;
    showAddAssets: boolean;
    tileSizes: number[];
    onPreviousPage: () => void;
    onNextPage: () => void;
    onAuthChanged: () => void;
    onAssetsAdded: () => void;
    onTileSizeChanged: (tileSize: number) => void;
    onVisibleRowsChanged: (visibleRows: number) => void;
    onPageSizeChanged: (pageSize: number) => void;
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
            visibleRows,
            userEmail,
            showAddAssets,
            tileSizes,
            onPreviousPage,
            onNextPage,
            onAuthChanged,
            onAssetsAdded,
            onTileSizeChanged,
            onVisibleRowsChanged,
            onPageSizeChanged
        } = this.props;

        const tileSizeIndex = Math.max(0, tileSizes.indexOf(tileSize));

        return (
            <div className="triage-toolbar">
                <div className="triage-navigation">
                    <Button disabled={page === 1} onClick={onPreviousPage}>Previous</Button>
                    <Text>Page {page} of {totalPages}</Text>
                    <Button disabled={page >= totalPages} onClick={onNextPage}>Next</Button>
                </div>
                <div className="triage-auth-info">
                    <AuthInfo userEmail={userEmail} onAuthChanged={onAuthChanged}/>
                </div>
                <div className="triage-options">
                    {showAddAssets
                        ? <AddAssets onAssetsAdded={onAssetsAdded}/>
                        : null}
                    <Text>Tile size</Text>
                    <div style={{ minWidth: "180px" }}>
                        <Slider
                            min={0}
                            max={tileSizes.length - 1}
                            step={1}
                            value={tileSizeIndex}
                            onChange={(_, data) => onTileSizeChanged(tileSizes[data.value])}
                            aria-label="Tile size"
                        />
                        <Text>{tileSize}px</Text>
                    </div>
                    <GridSettings
                        visibleRows={visibleRows}
                        pageSize={pageSize}
                        onVisibleRowsChanged={onVisibleRowsChanged}
                        onPageSizeChanged={onPageSizeChanged}
                    />
                </div>
            </div>
        );
    }
}
