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

interface GammaImageState
{
    naturalWidth: number;
    naturalHeight: number;
    viewportWidth: number;
    viewportHeight: number;
}

export class GammaImage extends React.Component<GammaImageProps, GammaImageState>
{
    private readonly filterId: string;
    private imageRef: React.RefObject<HTMLImageElement | null>;

    public constructor(props: GammaImageProps)
    {
        super(props);

        this.filterId = `gamma-${crypto.randomUUID()}`;
        this.imageRef = React.createRef<HTMLImageElement>();
        this.state = {
            naturalWidth: 0,
            naturalHeight: 0,
            viewportWidth: 0,
            viewportHeight: 0
        };
    }

    public componentDidMount(): void
    {
        window.addEventListener("resize", this.measureViewport);
        this.measureViewport();
    }

    public componentWillUnmount(): void
    {
        window.removeEventListener("resize", this.measureViewport);
    }

    public componentDidUpdate(prevProps: GammaImageProps): void
    {
        if (prevProps.src !== this.props.src)
            this.setState({ naturalWidth: 0, naturalHeight: 0 });

        this.measureViewport();
    }

    private measureViewport = (): void =>
    {
        const imageElement = this.imageRef.current;
        const viewport = imageElement?.parentElement;
        if (!viewport)
            return;

        const viewportWidth = viewport.clientWidth;
        const viewportHeight = viewport.clientHeight;
        if (viewportWidth !== this.state.viewportWidth || viewportHeight !== this.state.viewportHeight)
            this.setState({ viewportWidth, viewportHeight });
    }

    private getQuarterTurnScale(rotation: number): number
    {
        const normalizedRotation = ((rotation % 360) + 360) % 360;
        const isQuarterTurnRotation = normalizedRotation === 90 || normalizedRotation === 270;

        if (!isQuarterTurnRotation)
            return 1;

        const { viewportWidth, viewportHeight, naturalWidth, naturalHeight } = this.state;
        if (viewportWidth <= 0 || viewportHeight <= 0 || naturalWidth <= 0 || naturalHeight <= 0)
            return 1;

        const imageAspect = naturalWidth / naturalHeight;
        const viewportAspect = viewportWidth / viewportHeight;

        let displayedWidth = viewportWidth;
        let displayedHeight = viewportWidth / imageAspect;

        if (imageAspect <= viewportAspect)
        {
            displayedHeight = viewportHeight;
            displayedWidth = viewportHeight * imageAspect;
        }

        const rotatedWidth = displayedHeight;
        const rotatedHeight = displayedWidth;

        return Math.min(1, viewportWidth / rotatedWidth, viewportHeight / rotatedHeight);
    }

    public render(): React.ReactNode
    {
        const exponent: number = 1 / (this.props.gamma ?? 1);
        const normalizedRotation = ((this.props.rotation ?? 0) % 360 + 360) % 360;
        const rotationScale = this.getQuarterTurnScale(normalizedRotation);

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
                    ref={this.imageRef}
                    src={this.props.src}
                    alt={this.props.alt ?? ""}
                    className={this.props.className}
                    loading={this.props.loading}
                    decoding={this.props.decoding}
                    onClick={this.props.onClick}
                    onLoad={event => this.setState({ naturalWidth: event.currentTarget.naturalWidth, naturalHeight: event.currentTarget.naturalHeight })}
                    style={{
                        filter: `url("#${this.filterId}")`,
                        transform: `rotate(${normalizedRotation}deg) scale(${rotationScale})`
                    }}
                />
            </>
        );
    }
}