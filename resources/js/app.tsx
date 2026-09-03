import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';

const appName = import.meta.env.VITE_APP_NAME || 'ERP Sabatani';

const getAssetBase = () => {
    const pathname = window.location.pathname;
    const publicIndex = pathname.indexOf('/public');

    if (publicIndex !== -1) {
        return `${window.location.origin}${pathname.slice(0, publicIndex + 7)}`;
    }

    return window.location.origin;
};

const normalizePath = (path: string) => {
    if (!path) return path;
    return path.startsWith('/') ? path : `/${path}`;
};

const asset = (path: string) => {
    if (!path) return path;
    if (/^(?:https?:)?\/\//.test(path)) {
        return path;
    }

    const normalized = normalizePath(path);
    const base = getAssetBase();
    return `${base}${normalized}`.replace(/([^:]\/)\/+/g, '$1');
};

;(globalThis as any).asset = asset;

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
