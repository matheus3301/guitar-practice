import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  viteFinal: async config => ({ ...config, plugins: config.plugins?.filter(plugin => !plugin || Array.isArray(plugin) || !('name' in plugin) || !plugin.name?.includes('vite-plugin-pwa')) }),
  core: { disableWhatsNewNotifications: true }
};

export default config;
