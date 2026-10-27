export interface AuthResult
{
    displayName: string;
    userId: string;
    email: string;
}

export const EmptyAuthResult: AuthResult = {
    displayName: "",
    userId: "",
    email: "",
};