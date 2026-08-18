import type { Meta, StoryObj } from '@storybook/react-vite';
import { fretboardNotes } from '../../data/demoCourse';
import { Fretboard } from './Fretboard';
const meta = { title:'Musical/Fretboard', component:Fretboard, args:{title:'A menor pentatônica',notes:fretboardNotes,initialMode:'degree',interactive:true} } satisfies Meta<typeof Fretboard>;
export default meta;
export const Degrees: StoryObj<typeof meta> = {};
export const NoteNames: StoryObj<typeof meta> = { args:{initialMode:'note'} };
export const SuggestedRoute: StoryObj<typeof meta> = { args:{initialMode:'route'} };
export const Static: StoryObj<typeof meta> = { args:{interactive:false} };
