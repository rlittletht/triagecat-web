import * as React from "react";
import { Dropdown, Option, Text } from "@fluentui/react-components";

export interface AssetGroupFilterProps
{
    assetGroupNames: string[];
    selectedAssetGroupName?: string;
    onAssetGroupChanged: (assetGroupName?: string) => void;
}

export class AssetGroupFilter extends React.PureComponent<AssetGroupFilterProps>
{
    render(): React.ReactNode
    {
        const { assetGroupNames, selectedAssetGroupName, onAssetGroupChanged } = this.props;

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
            <>
                <Text>Asset group</Text>
                <Dropdown
                    value={selectedAssetGroupText}
                    style={{ minWidth: "25px" }}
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
            </>
        );
    }
}
