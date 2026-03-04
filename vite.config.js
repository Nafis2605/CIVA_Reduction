import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
/** Serves project's data/datasets folder at /data/datasets in dev so the app can load VTI files. */
function serveDataDatasets() {
    const dataDir = path.resolve(__dirname, 'data', 'datasets');
    return {
        name: 'serve-data-datasets',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                const urlPath = req.url?.split('?')[0] ?? '';
                if (!urlPath.startsWith('/data/datasets/')) {
                    next();
                    return;
                }
                const relative = urlPath.replace(/^\//, '').replace(/^data\/datasets\/?/, '') || '';
                const filePath = path.join(dataDir, relative);
                if (!filePath.startsWith(dataDir) || path.relative(dataDir, filePath).startsWith('..')) {
                    next();
                    return;
                }
                fs.stat(filePath, (err, stat) => {
                    if (err != null || !stat.isFile()) {
                        next();
                        return;
                    }
                    res.setHeader('Content-Type', 'application/octet-stream');
                    fs.createReadStream(filePath).pipe(res);
                });
            });
        },
    };
}
export default defineConfig({
    plugins: [serveDataDatasets(), react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    // VTK.js ESM/global compatibility
    define: {
        // Browser: some deps (e.g. globalthis) expect `global`; Vite does not inject it by default
        global: 'globalThis',
    },
    optimizeDeps: {
        // Force pre-bundle VTK.js so its deep ESM graph is resolved and cached in dev
        include: ['@kitware/vtk.js'],
    },
    build: {
        // VTK.js targets ES6+; avoid over-transpiling
        target: 'esnext',
        commonjsOptions: {
            // Ensure CJS deps used by VTK (e.g. gl-matrix) are transformed
            transformMixedEsModules: true,
        },
    },
});
