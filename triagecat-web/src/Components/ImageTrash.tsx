import * as React from "react";
import { Button, Tooltip } from "@fluentui/react-components";
import { DeleteRegular, DeleteFilled } from "@fluentui/react-icons";

export interface ImageTrashProps
{
    imagePath: string;
    trashed: boolean;
    onTrashRequested: () => void;
    buttonClassName: string;
    buttonAppearance: "secondary" | "subtle";
}

export class ImageTrash extends React.PureComponent<ImageTrashProps>
{
    render(): React.ReactNode
    {
        const { imagePath, trashed, onTrashRequested, buttonClassName, buttonAppearance } = this.props;

        return (
            <Tooltip content="Move to trash" relationship="label">
                <Button
                    size="large"
                    appearance={trashed ? "primary" : buttonAppearance}
                    className={buttonClassName}
                    icon={ trashed ? <DeleteFilled/> : <DeleteRegular/>}
                    aria-pressed={trashed}
                    aria-label={`Move ${imagePath} to trash`}
                    onClick={onTrashRequested}
                />
            </Tooltip>
        );
    }
}
