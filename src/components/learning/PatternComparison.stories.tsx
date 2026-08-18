import type { Meta, StoryObj } from '@storybook/react-vite';
import { PatternComparison } from './PatternComparison';
const patterns = [{id:'shape',title:'Preso ao shape',description:'Movimento vertical previsível',tablature:'5—8 · 5—8 · 5—7 · 5—7'},{id:'diagonal',title:'Seguindo a direção',description:'Movimento diagonal pelo braço',tablature:'5—8—10 · 7—10 · 9—12',highlighted:true}];
const meta = { title:'Learning/Pattern comparison', component:PatternComparison, args:{patterns} } satisfies Meta<typeof PatternComparison>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
