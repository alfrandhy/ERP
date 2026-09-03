import type { route as routeFn } from 'ziggy-js';

declare global {
    var route: typeof routeFn;
    var asset: (path: string) => string;
}

export {};
