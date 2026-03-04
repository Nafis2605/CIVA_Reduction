import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
export default defineConfig({
    plugins: [react()],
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
