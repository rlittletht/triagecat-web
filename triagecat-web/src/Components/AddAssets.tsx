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
import { ThetacatTriageCatTransformMap } from "../Model/AssetTransformation";

export interface AddAssetsProps
{
    onAssetsAdded?: () => void;
}

interface AddAssetsState
{
    open: boolean;
    rootPath: string;
    assetGroup: string;
    assetPathsText: string;
    submitting: boolean;
    error?: string;
}

interface ExtractTransformResult
{
    found: boolean;
    parameter: string | undefined;
    description: string;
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
            assetGroup: "",
            assetPathsText: "",
            submitting: false
        };
    }

    private extractTransformation(transformString: string, description: string): ExtractTransformResult
    {
        // Escape any regular expression characters in the substring.
        const escaped = transformString.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const regex = new RegExp(
            `(^|,)${escaped}(?:\\(([^)]*)\\))?(,|$)`
        );

        const match = regex.exec(description);

        if (!match)
        {
            return {
                found: false,
                parameter: undefined,
                description
            };
        }

        // Preserve a separating comma if there is text on both sides.
        const replacement = match[1] && match[3] ? "," : "";

        const remaining =
            description.substring(0, match.index) + replacement + description.substring(match.index + match[0].length);

        return {
            found: true,
            parameter: match[2],
            description: remaining.replace(/^,+|,+$/g, "")
        };
    }

    private expandTransformationsFromAssetNotes(addAsset: AddAsset)
    {
        if (!addAsset.notes)
            return;

        for (const [transformTag, transformType] of ThetacatTriageCatTransformMap.entries())
        {
            const result = this.extractTransformation(transformTag, addAsset.notes);

            if (result.found)
            {
                addAsset.notes = result.description;
                addAsset.assetTransformations = addAsset.assetTransformations || [];
                addAsset.assetTransformations.push(
                    {
                        id: "",
                        transformation: transformType,
                        value: result.parameter || "true"
                    });
            }
        }
    }

    private parseLines(input: string): AddAsset[]
    {
        const lines = input.split(/\r?\n/);
        const assets: AddAsset[] = [];

        for (const line of lines)
        {
            const splitCsv = line
                .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
                .map((value) => value.trim().replace(/^"(.*)"$/, "$1").replace(/""/g, "\""));

            const addAsset: AddAsset = {path: splitCsv[0], notes: splitCsv[1] || undefined };
            this.expandTransformationsFromAssetNotes(addAsset);
            assets.push(addAsset);
        }

        return assets;
    }

    private async doAddAssets(): Promise<void>
    {
        const { rootPath, assetGroup, assetPathsText } = this.state;
        const assets = this.parseLines(assetPathsText);

        if (assets.length === 0)
        {
            this.setState({ error: "Enter one or more asset paths." });
            return;
        }

        this.setState({ submitting: true, error: undefined });

        for (let i = 0; i < assets.length; i++)
        {
            if (rootPath.trim() !== "")
            {
                const slash = rootPath.trim().endsWith("/") ? "" : "/";
                assets[i].path = rootPath.trim() + slash + assets[i].path;
            }

            if (assetGroup.trim() !== "")
                assets[i].assetGroupName = assetGroup.trim();
        }

        try
        {
            await this.context.WebApi.Assets.AddAssets(assets);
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
        const { open, rootPath, assetGroup, assetPathsText, submitting, error } = this.state;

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
                        onChange={(_, data) => this.setState({ rootPath: data.value })}/>
                    <Text>Asset group</Text>
                    <Input
                        placeholder="Optional asset group"
                        value={assetGroup}
                        onChange={(_, data) => this.setState({ assetGroup: data.value })}/>
                    <Textarea
                                        resize="vertical"
                                        rows={8}
                                        style={{ width: "100%" }}
                                        placeholder="One asset path per line (optional metatags after comma)"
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