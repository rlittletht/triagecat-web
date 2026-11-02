export interface UserPreferences
{
    imagesPerPage: number;
    tileSize: number;
    defaultFilter: string;
}

export const EmptyUserPreferences: UserPreferences = {
    imagesPerPage: 0,
    tileSize: 0,
    defaultFilter: ""
};
