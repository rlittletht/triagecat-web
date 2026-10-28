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
    Textarea
} from "@fluentui/react-components";

export interface ImageNotesDialogProps
{
    open: boolean;
    notes: string;
    onNotesChanged: (notes: string) => void;
    onCancel: () => void;
    onSave: () => void;
}

export class ImageNotesDialog extends React.PureComponent<ImageNotesDialogProps>
{
    render(): React.ReactNode
    {
        const { open, notes, onNotesChanged, onCancel, onSave } = this.props;

        return (
            <Dialog open={open} onOpenChange={(_, data) =>
            {
                if (!data.open)
                    onCancel();
            }}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Image notes</DialogTitle>
                        <DialogContent>
                            <Textarea
                                resize="vertical"
                                rows={6}
                                style={{ width: "100%" }}
                                value={notes}
                                onChange={(_, data) => onNotesChanged(data.value)}
                            />
                        </DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={onCancel}>Cancel</Button>
                            <Button appearance="primary" onClick={onSave}>Save</Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        );
    }
}
