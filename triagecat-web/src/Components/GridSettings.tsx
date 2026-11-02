import * as React from "react";
import
{
    Button,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Dropdown,
    Option,
    Text
} from "@fluentui/react-components";
import { SettingsRegular } from "@fluentui/react-icons";
import { AddAssets } from "./AddAssets";
import { CreateAssetGroup } from "./CreateAssetGroup";
import { s_staticConfig } from "../StaticConfig";

export interface GridSettingsProps
{
    pageSize: number;
    showAddAssets: boolean;
    onAssetsAdded: () => void;
    onPageSizeChanged: (pageSize: number) => void;
}

interface GridSettingsState
{
    open: boolean;
}

/*----------------------------------------------------------------------------
    %%Class: GridSettings
----------------------------------------------------------------------------*/
export class GridSettings extends React.Component<GridSettingsProps, GridSettingsState>
{
    constructor(props: GridSettingsProps)
    {
        super(props);
        this.state = {
            open: false
        };
    }

    render(): React.ReactNode
    {
        const { pageSize, showAddAssets, onAssetsAdded, onPageSizeChanged } = this.props;
        const { open } = this.state;

        return (
            <>
                <Button
                    appearance="secondary"
                    icon={<SettingsRegular />}
                    aria-label="Grid settings"
                    onClick={() => this.setState({ open: true })}
                />
                <Dialog open={open} onOpenChange={(_, data) => this.setState({ open: data.open })}>
                    <DialogSurface>
                        <DialogBody>
                            <DialogTitle>Grid settings</DialogTitle>
                            <DialogContent>
                                <div style={{ display: "grid", gap: "12px" }}>
                                    <div>
                                        <Text>Images/page</Text>
                                        <Dropdown value={String(pageSize)} selectedOptions={[String(pageSize)]}
                                                  onOptionSelect={(_, data) => onPageSizeChanged(Number(data.optionValue))}>
                                            {s_staticConfig.availablePageSizes.map(n => <Option key={n} value={String(n)} text={String(n)}>{n}</Option>)}
                                        </Dropdown>
                                    </div>
                                    {showAddAssets
                                        ? <div>
                                            <Text>Add assets</Text>
                                            <AddAssets onAssetsAdded={onAssetsAdded}/>
                                        </div>
                                        : null}
                                    {showAddAssets
                                        ? <div>
                                            <Text>Asset groups</Text>
                                            <CreateAssetGroup/>
                                        </div>
                                        : null}
                                </div>
                            </DialogContent>
                            <DialogActions>
                                <Button appearance="primary" onClick={() => this.setState({ open: false })}>Done</Button>
                            </DialogActions>
                        </DialogBody>
                    </DialogSurface>
                </Dialog>
            </>
        );
    }
}
