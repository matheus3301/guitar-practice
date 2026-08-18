import type { Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import '../src/styles/global.css';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
    options: { storySort: { order: ['Foundations', 'Musical', 'Learning', 'Navigation', 'Pages'] } },
    backgrounds: { disable: true }
  },
  globalTypes: {
    theme: {
      description: 'Tema da interface',
      toolbar: {
        icon: 'paintbrush',
        items: [{ value: 'light', title: 'Claro' }, { value: 'dark', title: 'Escuro' }],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => {
      useEffect(() => {
        document.documentElement.dataset.theme = context.globals.theme;
      }, [context.globals.theme]);
      return <div className="storybook-canvas"><Story /></div>;
    }
  ],
  tags: ['autodocs']
};

export default preview;
