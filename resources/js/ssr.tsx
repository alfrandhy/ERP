import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import ReactDOMServer from 'react-dom/server';
import { type RouteName, route } from 'ziggy-js';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => `${title} - ${appName}`,
        resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
        setup: ({ App, props }) => {
            const ziggy = (page.props as any).ziggy;

            ;(global as any).route = (name: string, params?: any, absolute?: boolean) =>
                route(name, params as any, absolute, {
                    ...ziggy,
                    location: new URL(ziggy.location),
                });

            const getSsrAssetBase = () => {
                if (!ziggy?.location) {
                    return 'http://202.51.116.189/sabatani/public';
                }

                const url = new URL(ziggy.location);
                const path = url.pathname;
                const publicIndex = path.indexOf('/public');

                if (publicIndex !== -1) {
                    return `${url.origin}${path.slice(0, publicIndex + 7)}`;
                }

                return url.origin;
            };

            const ssrAsset = (path: string) => {
                if (!path) return path;
                if (/^(?:https?:)?\/\//.test(path)) {
                    return path;
                }

                const normalized = path.startsWith('/') ? path : `/${path}`;
                const base = getSsrAssetBase();
                return `${base}${normalized}`.replace(/([^:]\/)\/+/g, '$1');
            };

            ;(global as any).asset = ssrAsset;

            return <App {...props} />;
        },
    }),
);
