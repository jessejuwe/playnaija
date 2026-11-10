import { en, type Messages } from './en'

/** Igbo stub — Phase 4 native review pending */
export const ig: Messages = {
  ...en,
  tagline: 'Egwuregwu Naijiria. Lagos After Dark. (ig stub)',
  home: {
    ...en.home,
    hub: 'Ebe Egwuregwu (ig)',
    dailyHero: 'Daily Deal meghere taa (ig stub)',
    openLobby: 'Mepee lobby (ig)',
  },
  lobby: { ...en.lobby, title: 'Lobby (ig)', addBot: 'Tinye bot (ig)' },
  property: { ...en.property, title: 'Estate Run (ig)', ph: 'Bọọdụ Port Harcourt' },
}
