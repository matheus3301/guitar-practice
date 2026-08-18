import type { Meta, StoryObj } from '@storybook/react-vite';

function Foundations() {
  const colors = [['Fiesta Red','var(--color-fiesta)'],['Oxblood','var(--color-oxblood)'],['Carbon','var(--color-carbon)'],['Paper','var(--color-paper)'],['Chalk','var(--color-chalk)'],['Ink','var(--color-ink)']];
  return <div style={{maxWidth:1000,margin:'auto'}}><p className="eyebrow">Foundations</p><h1 style={{font:'500 56px var(--font-display)',margin:'12px 0 36px'}}>Sistema visual Forma</h1><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:12}}>{colors.map(([name,color])=><div key={name} style={{border:'1px solid var(--color-line)',borderRadius:16,overflow:'hidden',background:'var(--color-chalk)'}}><div style={{height:100,background:color}}/><strong style={{display:'block',padding:'14px 14px 2px'}}>{name}</strong><code style={{display:'block',padding:'0 14px 14px',color:'var(--color-text-muted)',fontSize:10}}>{color}</code></div>)}</div><div style={{marginTop:45,borderTop:'1px solid var(--color-line)',paddingTop:30}}><h2 style={{font:'500 38px var(--font-display)'}}>Fraunces dá voz ao conteúdo.</h2><p style={{font:'16px/1.8 var(--font-body)',color:'var(--color-text-muted)'}}>Manrope mantém a leitura longa confortável e IBM Plex Mono identifica dados musicais, andamento e estrutura.</p><p className="utility-label">Pentatônica · navegação diagonal · 64 BPM</p></div></div>;
}
const meta = { title:'Foundations/Design tokens', component:Foundations } satisfies Meta<typeof Foundations>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
