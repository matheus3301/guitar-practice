import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], test: { include: ['src/**/*.test.{ts,tsx}'], environment: 'jsdom', setupFiles: ['./src/testing/setup.ts'], coverage: { provider: 'v8', reporter: ['text', 'html'], include: ['src/course-engine/**/*.ts', 'src/progress/**/*.ts', 'src/blocks/**/*.tsx'] } } });
