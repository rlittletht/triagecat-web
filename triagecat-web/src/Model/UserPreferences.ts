export interface UserPreferences
{
    visibleRows: number;
    imagesPerPage: number;
}

export const EmptyUserPreferences: UserPreferences = {
    visibleRows: 0,
    imagesPerPage: 0,
};
