export interface UserPreferences
{
    imagesPerPage: number;
    tileSize: number;
}

export const EmptyUserPreferences: UserPreferences = {
    imagesPerPage: 0,
    tileSize: 0
};
