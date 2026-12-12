export interface AuthResult
{
    displayName: string;
    userId: string;
    email: string;
    showDatabaseRepair: boolean;
    allowResetPassword: boolean;
    showAddAssets: boolean;
    showDeleteAsset: boolean;

}

export const EmptyAuthResult: AuthResult = {
    displayName: "",
    userId: "",
    email: "",
    showDatabaseRepair: false,
    allowResetPassword: false,
    showAddAssets: false,
    showDeleteAsset: false
};