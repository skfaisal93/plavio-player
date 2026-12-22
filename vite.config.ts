import { readFileSync, rmSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

// One file to put on a page, so the styles travel inside the script.
const stylesInside = (): Plugin => ({
    name: 'styles-inside',
    enforce: 'post',
    writeBundle() { rmSync('dist/standalone.css', { force: true }); },
    generateBundle(_options, bundle) {
        const css = Object.values(bundle).find(f => f.type === 'asset' && f.fileName.endsWith('.css'));
        const js = Object.values(bundle).find(f => f.type === 'chunk');
        if (css?.type !== 'asset' || js?.type !== 'chunk') return;
        js.code = `(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(String(css.source))};document.head.append(s)})();\n${js.code}`;
        delete bundle[css.fileName];
    },
});

export default defineConfig(({ mode }) => {
    const css = { modules: { generateScopedName: 'plavio-[local]' } };
    const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
    if (mode === 'standalone') {
        return {
            css,
            define: { 'process.env.NODE_ENV': '"production"' },
            resolve: { alias: { 'react-dom/client': 'preact/compat/client', 'react/jsx-runtime': 'preact/jsx-runtime', 'react-dom': 'preact/compat', react: 'preact/compat' } },
            plugins: [stylesInside()],
            build: {
                emptyOutDir: false,
                lib: { entry: 'src/standalone.tsx', name: 'Plavio', formats: ['iife'], fileName: () => 'plavio.js', cssFileName: 'standalone' },
                rollupOptions: { output: { banner: `/* plavio-player ${version}, MIT. Includes Preact (MIT) and hls.js (Apache-2.0). */` } },
            },
        };
    }
    return {
        css,
        build: {
            lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'style' },
            rollupOptions: { external: [/^react/, 'hls.js'], output: { banner: "'use client';" } },
        },
    };
});
