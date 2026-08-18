import type { Meta, StoryObj } from '@storybook/react-vite';
import { App } from './App';
const meta = { title:'Pages/Lesson page', component:App, parameters:{layout:'fullscreen'} } satisfies Meta<typeof App>;
export default meta;
export const CompleteLesson: StoryObj<typeof meta> = {};
