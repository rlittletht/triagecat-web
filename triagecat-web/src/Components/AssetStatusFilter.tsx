import * as React from "react";
import { Dropdown, Option, Text } from "@fluentui/react-components";

export type AssetStatusFilterValue = "all" | "untriaged" | "trashed";

export interface AssetStatusFilterProps
{
    value: AssetStatusFilterValue;
    onFilterChanged: (filter: AssetStatusFilterValue) => void;
}

export class AssetStatusFilter extends React.PureComponent<AssetStatusFilterProps>
{
    render(): React.ReactNode
    {
        const { value, onFilterChanged } = this.props;

        return (
            <>
                <Text>Show</Text>
                <Dropdown
                    style={{ minWidth: "25px" }}
                    value={value === "all" ? "All items" : value === "trashed" ? "Trashed" : "Untriaged"}
                    selectedOptions={[value]}
                    onOptionSelect={(_, data) => onFilterChanged((data.optionValue as AssetStatusFilterValue) ?? "all")}
                    aria-label="Triage filter">
                    <Option value="all" text="All items">All items</Option>
                    <Option value="untriaged" text="Untriaged">Untriaged</Option>
                    <Option value="trashed" text="Trashed">Trashed</Option>
                </Dropdown>
            </>
        );
    }
}
