import * as React from "react";
import { IAppContext, TheAppContext } from "../Controller/AppContext";
import { EmptyUserPreferences } from "../Model/UserPreferences";
import
{
    Button,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Input,
    Link,
    Text
} from "@fluentui/react-components";

export interface LoginProps
{
    onLoggedIn?: () => void;
}

interface LoginState
{
    open: boolean;
    email: string;
    password: string;
    submitting: boolean;
    error?: string;
}

/*----------------------------------------------------------------------------
    %%Class: Login
----------------------------------------------------------------------------*/
export class Login extends React.Component<LoginProps, LoginState>
{
    declare context: IAppContext;
    static contextType = TheAppContext;

    constructor(props: LoginProps)
    {
        super(props);
        this.state = {
            open: false,
            email: "",
            password: "",
            submitting: false
        };
    }

    private async doLogin(): Promise<void>
    {
        const { email, password } = this.state;

        if (email.trim() === "" || password === "")
        {
            this.setState({ error: "Email and password are required." });
            return;
        }

        this.setState({ submitting: true, error: undefined });

        try
        {
            const authInfo = await this.context.WebApi.Auth.Login(email.trim(), password);
            this.context.authInfo = authInfo;

            if (authInfo.userId !== "")
            {
                const preferences = await this.context.WebApi.Users.GetUserPreferences(authInfo.userId);
                this.context.userPreferences = preferences;
            }
            else
                this.context.userPreferences = EmptyUserPreferences;

            this.setState({ open: false, password: "", submitting: false });
            this.props.onLoggedIn?.();
        }
        catch (error)
        {
            this.setState({ submitting: false, error: String(error) });
        }
    }

    private onDialogKeyDown(ev: React.KeyboardEvent<HTMLDivElement>): void
    {
        if (ev.key !== "Enter" || this.state.submitting)
            return;

        ev.preventDefault();
        void this.doLogin();
    }

    render(): React.ReactNode
    {
        const { open, email, password, submitting, error } = this.state;

        return (
            <>
                <Link href="#" onClick={(ev) =>
                {
                    ev.preventDefault();
                    this.setState({ open: true, error: undefined });
                }}>Login</Link>
                <Dialog open={open} onOpenChange={(_, data) => this.setState({ open: data.open })}>
                    <DialogSurface onKeyDown={(ev) => this.onDialogKeyDown(ev)}>
                        <DialogBody>
                            <DialogTitle>Login</DialogTitle>
                            <DialogContent>
                                <div style={{ display: "grid", gap: "8px" }}>
                                    <Input
                                        type="email"
                                        placeholder="Email"
                                        value={email}
                                        onChange={(_, data) => this.setState({ email: data.value })}
                                    />
                                    <Input
                                        type="password"
                                        placeholder="Password"
                                        value={password}
                                        onChange={(_, data) => this.setState({ password: data.value })}
                                    />
                                    {error ? <Text role="alert">{error}</Text> : null}
                                </div>
                            </DialogContent>
                            <DialogActions>
                                <Button appearance="secondary" onClick={() => this.setState({ open: false })}>Cancel</Button>
                                <Button appearance="primary" disabled={submitting} onClick={() => void this.doLogin()}>{submitting ? "Logging in..." : "Login"}</Button>
                            </DialogActions>
                        </DialogBody>
                    </DialogSurface>
                </Dialog>
            </>
        );
    }
}
