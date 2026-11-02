import * as React from "react";
import
{
    Button,
    Dropdown,
    Option,
    Slider,
    Text
} from "@fluentui/react-components";
import { AuthInfo } from "./AuthInfo";
import { GridSettings } from "./GridSettings";

export interface ImageGridToolbarProps
{
    page: number;
    totalPages: number;
    pageSize: number;
    tileSize: number;
    triageFilter: "all" | "untriaged" | "trashed";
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
    onTriageFilterChanged: (filter: "all" | "untriaged" | "trashed") => void;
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
        const allAssetGroupOptionValue = "__all__";
        const noneAssetGroupOptionValue = "__none__";
        const selectedAssetGroupOptionValue = selectedAssetGroupName === undefined
            ? allAssetGroupOptionValue
            : selectedAssetGroupName === ""
                ? noneAssetGroupOptionValue
                : selectedAssetGroupName;
        const selectedAssetGroupText = selectedAssetGroupName === undefined
            ? "<All>"
            : selectedAssetGroupName === ""
                ? "<None>"
                : selectedAssetGroupName;

        return (
            <div className="triage-toolbar">
                <div className="triage-navigation">
                    <Button disabled={page === 1} onClick={onPreviousPage}>Previous</Button>
                    <Text>Page {page} of {totalPages}</Text>
                    <Button disabled={page >= totalPages} onClick={onNextPage}>Next</Button>
                    <Button onClick={onRefresh}>Refresh</Button>
                </div>
                <div className="triage-auth-info">
                    <AuthInfo userEmail={userEmail} onAuthChanged={onAuthChanged}/>
                </div>
                <div className="triage-options">
                    <div>
                        <Text>Show</Text>
                        <Dropdown
                            style={{minWidth: `25px`}}
                            value={triageFilter === "all" ? "All items" : triageFilter === "trashed" ? "Trashed" : "Untriaged"}
                            selectedOptions={[triageFilter]}
                            onOptionSelect={(_, data) => onTriageFilterChanged((data.optionValue as "all" | "untriaged" | "trashed") ?? "all")}
                            aria-label="Triage filter">
                            <Option value="all" text="All items">All items</Option>
                            <Option value="untriaged" text="Untriaged">Untriaged</Option>
                            <Option value="trashed" text="Trashed">Trashed</Option>
                        </Dropdown>
                    </div>
                    <div>
                        <Text>Asset group</Text>
                        <Dropdown
                            value={selectedAssetGroupText}
                            style={{minWidth: `25px`}}
                            selectedOptions={[selectedAssetGroupOptionValue]}
                            onOptionSelect={(_, data) =>
                            {
                                const optionValue = String(data.optionValue ?? allAssetGroupOptionValue);
                                if (optionValue === allAssetGroupOptionValue)
                                {
                                    onAssetGroupChanged(undefined);
                                    return;
                                }

                                if (optionValue === noneAssetGroupOptionValue)
                                {
                                    onAssetGroupChanged("");
                                    return;
                                }

                                onAssetGroupChanged(optionValue);
                            }}
                            aria-label="Asset group filter">
                            <Option value={allAssetGroupOptionValue} text="<All>">&lt;All&gt;</Option>
                            <Option value={noneAssetGroupOptionValue} text="<None>">&lt;None&gt;</Option>
                            {assetGroupNames.map(name => <Option key={name} value={name} text={name}>{name}</Option>)}
                        </Dropdown>
                    </div>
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
                        pageSize={pageSize}
                        showAddAssets={showAddAssets}
                        onAssetsAdded={onAssetsAdded}
                        onPageSizeChanged={onPageSizeChanged}
                    />
                </div>
            </div>
        );
    }
}
