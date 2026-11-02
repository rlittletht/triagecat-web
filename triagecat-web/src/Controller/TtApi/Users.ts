import { TtApiBase } from "./TtApiBase";
import { IAppContext } from "../AppContext";
import { UserPreferences } from "../../Model/UserPreferences";
import { WebApiInterop } from "../WebApiInterop";

export class Users extends TtApiBase
{
    constructor(apiInterop: WebApiInterop, AppContext: IAppContext)
    {
        super(apiInterop, AppContext);
    }

    private NormalizeUserPreferences(preferences: UserPreferences): UserPreferences
    {
        const imagesPerPage = Number((preferences as any).imagesPerPage);
        const tileSize = Number((preferences as any).tileSize);

        return {
            imagesPerPage: Number.isFinite(imagesPerPage) ? imagesPerPage : 0,
            tileSize: Number.isFinite(tileSize) ? tileSize : 0,
            defaultFilter: preferences.defaultFilter || ""
        };
    }

    /*----------------------------------------------------------------------------
        %%Function: GetUserPreferences
        %%Qualified: Users.GetUserPreferences
    ----------------------------------------------------------------------------*/
    async GetUserPreferences(userId: string): Promise<UserPreferences>
    {
        const results = await this.ApiInterop.Fetch<UserPreferences>(
            "api/users/GetUserPreferences",
            [{ userId }]);

        return this.NormalizeUserPreferences(results);
    }

    /*----------------------------------------------------------------------------
        %%Function: UpdateUserPreferences
        %%Qualified: Users.UpdateUserPreferences
    ----------------------------------------------------------------------------*/
    async UpdateUserPreferences(basePreferences: UserPreferences, updatedPreferences: UserPreferences): Promise<number>
    {
        const normalizedBase = this.NormalizeUserPreferences(basePreferences);
        const normalizedUpdated = this.NormalizeUserPreferences(updatedPreferences);

        const results = await this.ApiInterop.FetchPost<number>(
            "api/users/UpdateUserPreferences",
            {
                baseUserPreferences: normalizedBase,
                updatedUserPreferences: normalizedUpdated
            });

        return results;
    }
}
