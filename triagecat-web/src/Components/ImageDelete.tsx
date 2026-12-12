import * as React from "react";
import { Button, Tooltip } from "@fluentui/react-components";
import { DeleteDismissRegular } from "@fluentui/react-icons";

export interface ImageDeleteProps
{
    imagePath: string;
    onDeleteRequested: () => void;
    buttonClassName: string;
}

export class ImageDelete extends React.PureComponent<ImageDeleteProps>
{
    render(): React.ReactNode
    {
        const { imagePath, onDeleteRequested, buttonClassName } = this.props;

        return (
            <Tooltip content="Permanently delete asset" relationship="label">
                <Button
                    size="large"
                    appearance="subtle"
                    className={buttonClassName}
                    icon={<DeleteDismissRegular/>}
                    aria-label={`Permanently delete ${imagePath}`}
                    onClick={onDeleteRequested}
                />
            </Tooltip>
        );
    }
}
