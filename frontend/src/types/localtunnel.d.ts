
declare module 'localtunnel' {
    interface Tunnel {
        url: string;
        close(): void;
        on(event: string, callback: () => void): void;
    }

    interface TunnelOptions {
        port: number;
        subdomain?: string;
    }

    function localtunnel(options: TunnelOptions): Promise<Tunnel>;
    function localtunnel(port: number, options?: Omit<TunnelOptions, 'port'>): Promise<Tunnel>;

    export = localtunnel;
}
