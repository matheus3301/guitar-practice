import type { Meta, StoryObj } from '@storybook/react-vite';
import { lesson } from '../../data/demoCourse';
import { LessonHero } from './LessonHero';
const meta = { title:'Learning/Lesson hero', component:LessonHero, args:{lesson} } satisfies Meta<typeof LessonHero>;
export default meta;
export const Default: StoryObj<typeof meta> = { render:args=><div style={{maxWidth:1100,margin:'auto'}}><LessonHero {...args}/></div> };
