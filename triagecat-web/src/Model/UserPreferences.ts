export interface UserPreferences
{
    visibleRows: number;
    imagesPerPage: number;
    tileSize: number;
}

export const EmptyUserPreferences: UserPreferences = {
    visibleRows: 0,
    imagesPerPage: 0,
    tileSize: 0
};
