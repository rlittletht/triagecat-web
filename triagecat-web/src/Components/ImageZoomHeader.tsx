import * as React from "react";
import
{
    Text
} from "@fluentui/react-components";

export interface ImageZoomHeaderProps
{
    assetName?: string;
    notes: string;
}

/*----------------------------------------------------------------------------
    %%Class: ImageZoomHeader
----------------------------------------------------------------------------*/
export class ImageZoomHeader extends React.Component<ImageZoomHeaderProps>
{
    render(): React.ReactNode
    {
        const
            {
                assetName, notes
            } = this.props;

        return (
            <div className="zoom-header-line">
                <Text className="triage-image-viewer-filename">{assetName}</Text>
                { notes && <Text className="triage-image-viewer-caption">{notes}</Text> }
           </div>
        );
    }
}