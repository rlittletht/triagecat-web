import * as React from "react";
import { IAppContext, TheAppContext } from "../Controller/AppContext";
import { AddAsset } from "../Model/AddAsset";
import
{
    Button,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Input,
    Text,
    Textarea
} from "@fluentui/react-components";

export interface AddAssetsProps
{
    onAssetsAdded?: () => void;
}

interface AddAssetsState
{
    open: boolean;
    rootPath: string;
    assetPathsText: string;
    submitting: boolean;
    error?: string;
}

/*----------------------------------------------------------------------------
    %%Class: AddAssets
----------------------------------------------------------------------------*/
export class AddAssets extends React.Component<AddAssetsProps, AddAssetsState>
{
    declare context: IAppContext;
    static contextType = TheAppContext;

    constructor(props: AddAssetsProps)
    {
        super(props);
        this.state = {
            open: false,
            rootPath: "",
            assetPathsText: "",
            submitting: false
        };
    }

    private parsePaths(input: string): string[]
    {
        return input
            .split(/\r?\n/)
            .map(path => path.trim())
            .filter(path => path !== "");
    }

    private async doAddAssets(): Promise<void>
    {
        const { rootPath } = this.state;
        const paths = this.parsePaths(this.state.assetPathsText)
            .map(path => `${rootPath}${path}`);

        if (paths.length === 0)
        {
            this.setState({ error: "Enter one or more asset paths." });
            return;
        }

        this.setState({ submitting: true, error: undefined });

        try
        {
            const assetsToAdd: AddAsset[] = paths.map(path => ({ path }));
            await this.context.WebApi.Assets.AddAssets(assetsToAdd);
            this.setState({ open: false, assetPathsText: "", submitting: false });
            this.props.onAssetsAdded?.();
        }
        catch (error)
        {
            this.setState({ submitting: false, error: String(error) });
        }
    }

    render(): React.ReactNode
    {
        const { open, rootPath, assetPathsText, submitting, error } = this.state;

        return (
            <>
                <Button appearance="secondary" onClick={() => this.setState({ open: true, error: undefined })}>Add assets</Button>
                <Dialog open={open} onOpenChange={(_, data) => this.setState({ open: data.open })}>
                    <DialogSurface>
                        <DialogBody>
                            <DialogTitle>Add assets</DialogTitle>
                            <DialogContent>
                                <div style={{ display: "grid", gap: "8px" }}>
                                    <Text>Root path</Text>
                                    <Input
                                        placeholder="Optional root path"
                                        value={rootPath}
                                        onChange={(_, data) => this.setState({ rootPath: data.value })}
                                    />
                                    <Textarea
                                        resize="vertical"
                                        rows={8}
                                        style={{ width: "100%" }}
                                        placeholder="One asset path per line"
                                        value={assetPathsText}
                                        onChange={(_, data) => this.setState({ assetPathsText: data.value })}
                                    />
                                    {error ? <Text role="alert">{error}</Text> : null}
                                </div>
                            </DialogContent>
                            <DialogActions>
                                <Button appearance="secondary" onClick={() => this.setState({ open: false })}>Cancel</Button>
                                <Button appearance="primary" disabled={submitting} onClick={() => void this.doAddAssets()}>{submitting ? "Adding..." : "Add"}</Button>
                            </DialogActions>
                        </DialogBody>
                    </DialogSurface>
                </Dialog>
            </>
        );
    }
}
