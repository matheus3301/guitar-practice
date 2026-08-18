import type { Meta, StoryObj } from '@storybook/react-vite';
import { modules } from '../../data/demoCourse';
import { AppSidebar } from './AppSidebar';
import { MemoryRouter } from 'react-router';
const meta = { title:'Navigation/App sidebar', component:AppSidebar, parameters:{layout:'fullscreen'}, decorators:[Story=><MemoryRouter><Story/></MemoryRouter>], args:{modules,courseProgress:38,learnerName:'Matheus'} } satisfies Meta<typeof AppSidebar>;
export default meta;
export const Default: StoryObj<typeof meta> = { render:args=><div style={{width:272}}><AppSidebar {...args}/></div> };
export const NearCompletion: StoryObj<typeof meta> = { args:{courseProgress:82} };
