import * as React from "react";

interface GammaImageProps
{
    src: string;
    gamma?: number;
    alt?: string;
    className?: string;
    rotation?: number;
    loading?: "eager" | "lazy";
    decoding?: "sync" | "async" | "auto";
    onClick?: (event: React.MouseEvent<HTMLImageElement, MouseEvent>) => void;
}

export class GammaImage extends React.Component<GammaImageProps>
{
    private readonly filterId: string;

    public constructor(props: GammaImageProps)
    {
        super(props);

        this.filterId = `gamma-${crypto.randomUUID()}`;
    }

    public render(): React.ReactNode
    {
        const exponent: number = 1 / (this.props.gamma ?? 1);

        return (
            <>
                <svg
                    width="0"
                    height="0"
                    aria-hidden="true"
                    style={{position: "absolute"}}
                >
                    <defs>
                        <filter
                            id={this.filterId}
                            colorInterpolationFilters="sRGB"
                        >
                            <feComponentTransfer>
                                <feFuncR
                                    type="gamma"
                                    amplitude="1"
                                    exponent={exponent}
                                    offset="0"
                                />
                                <feFuncG
                                    type="gamma"
                                    amplitude="1"
                                    exponent={exponent}
                                    offset="0"
                                />
                                <feFuncB
                                    type="gamma"
                                    amplitude="1"
                                    exponent={exponent}
                                    offset="0"
                                />
                            </feComponentTransfer>
                        </filter>
                    </defs>
                </svg>

                <img
                    src={this.props.src}
                    alt={this.props.alt ?? ""}
                    className={this.props.className}
                    loading={this.props.loading}
                    decoding={this.props.decoding}
                    onClick={this.props.onClick}
                    style={{
                        filter: `url("#${this.filterId}")`,
                        transform: `rotate(${this.props.rotation ?? 0}deg)`
                    }}
                />
            </>
        );
    }
}