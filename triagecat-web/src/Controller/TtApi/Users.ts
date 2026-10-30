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
        const visibleRows = Number((preferences as any).visibleRows);
        const imagesPerPage = Number((preferences as any).imagesPerPage);

        return {
            visibleRows: Number.isFinite(visibleRows) ? visibleRows : 0,
            imagesPerPage: Number.isFinite(imagesPerPage) ? imagesPerPage : 0,
        };
    }

    /*----------------------------------------------------------------------------
        %%Function: GetUserPreferences
        %%Qualified: Users.GetUserPreferences
    ----------------------------------------------------------------------------*/
    async GetUserPreferences(userId: string): Promise<UserPreferences>
    {
        const results = await this.ApiInterop.Fetch<UserPreferences>(
            "api/auth/GetUserPreferences",
            [{ userId }]);

        return this.NormalizeUserPreferences(results);
    }
}
