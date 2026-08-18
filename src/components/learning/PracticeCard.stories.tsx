import type { Meta, StoryObj } from '@storybook/react-vite';
import { practiceSteps } from '../../data/demoCourse';
import { PracticeCard } from './PracticeCard';
const meta = { title:'Learning/Practice card', component:PracticeCard, args:{title:'Três notas, uma direção',duration:8,initialTempo:64,steps:practiceSteps} } satisfies Meta<typeof PracticeCard>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
export const SlowPractice: StoryObj<typeof meta> = { args:{initialTempo:48} };
