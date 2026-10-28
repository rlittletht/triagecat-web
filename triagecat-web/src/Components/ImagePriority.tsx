import * as React from "react";
import { Dropdown, Option } from "@fluentui/react-components";

interface ImagePriorityProps
{
    imagePath: string;
    tilesize: number;
    priority: number;
    onPriorityChanged: (priority: number) => void;
}

export function ImagePriority(props: ImagePriorityProps): React.ReactNode
{
    const selectedPriority = props.priority >= 3 ? 3 : props.priority >= 0 ? props.priority : 0;
    const priorityLabel =
        selectedPriority === 3 ? "High"
        : selectedPriority === 2 ? "Medium"
        : selectedPriority === 1 ? "Basic"
        : "None";

    return (
        <div className="triage-tile-stars" aria-label={`Priority: ${priorityLabel}`}>
            <Dropdown
                size="small"
                style={{minWidth: `${props.tilesize / 4}px`}}
                value={priorityLabel}
                selectedOptions={[String(selectedPriority)]}
                className="triage-priority-dropdown"
                aria-label={`Set priority for ${props.imagePath}`}
                onOptionSelect={(_, data) => props.onPriorityChanged(Number(data.optionValue ?? 0))}>
                <Option value="3">High</Option>
                <Option value="2">Medium</Option>
                <Option value="1">Basic</Option>
                <Option value="0">None</Option>
            </Dropdown>
        </div>
    );
}
