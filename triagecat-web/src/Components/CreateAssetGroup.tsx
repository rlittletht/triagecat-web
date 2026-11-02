import * as React from "react";
import { IAppContext, TheAppContext } from "../Controller/AppContext";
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

interface CreateAssetGroupState
{
    open: boolean;
    groupName: string;
    groupDescription: string;
    submitting: boolean;
    error?: string;
}

export class CreateAssetGroup extends React.Component<object, CreateAssetGroupState>
{
    declare context: IAppContext;
    static contextType = TheAppContext;

    constructor(props: object)
    {
        super(props);
        this.state = {
            open: false,
            groupName: "",
            groupDescription: "",
            submitting: false
        };
    }

    private async doCreateAssetGroup(): Promise<void>
    {
        const { groupName, groupDescription } = this.state;

        if (groupName.trim() === "")
        {
            this.setState({ error: "Asset group name is required." });
            return;
        }

        this.setState({ submitting: true, error: undefined });

        try
        {
            await this.context.WebApi.AssetGroups.CreateAssetGroup(
                {
                    id: "",
                    name: groupName.trim(),
                    description: groupDescription.trim()
                });

            this.setState({
                open: false,
                groupName: "",
                groupDescription: "",
                submitting: false,
                error: undefined
            });
        }
        catch (error)
        {
            this.setState({ submitting: false, error: String(error) });
        }
    }

    render(): React.ReactNode
    {
        const { open, groupName, groupDescription, submitting, error } = this.state;

        return (
            <>
                <Button appearance="secondary" onClick={() => this.setState({ open: true, error: undefined })}>Create asset group</Button>
                <Dialog open={open} onOpenChange={(_, data) => this.setState({ open: data.open })}>
                    <DialogSurface>
                        <DialogBody>
                            <DialogTitle>Create asset group</DialogTitle>
                            <DialogContent>
                                <div style={{ display: "grid", gap: "8px" }}>
                                    <Text>Asset Group Name</Text>
                                    <Input
                                        value={groupName}
                                        onChange={(_, data) => this.setState({ groupName: data.value })}
                                    />
                                    <Text>Group Description</Text>
                                    <Textarea
                                        resize="vertical"
                                        rows={4}
                                        style={{ width: "100%" }}
                                        value={groupDescription}
                                        onChange={(_, data) => this.setState({ groupDescription: data.value })}
                                    />
                                    {error ? <Text role="alert">{error}</Text> : null}
                                </div>
                            </DialogContent>
                            <DialogActions>
                                <Button appearance="secondary" onClick={() => this.setState({ open: false })}>Cancel</Button>
                                <Button appearance="primary" disabled={submitting} onClick={() => void this.doCreateAssetGroup()}>{submitting ? "Creating..." : "Create"}</Button>
                            </DialogActions>
                        </DialogBody>
                    </DialogSurface>
                </Dialog>
            </>
        );
    }
}
