import { en, type Messages } from './en'

/** Yoruba stub — Phase 4 native review pending */
export const yo: Messages = {
  ...en,
  tagline: 'Awọn ere Naijiria. Ìṣẹ́lẹ̀ alẹ́ Lagos. (yo stub)',
  home: {
    ...en.home,
    hub: 'Ibi Ere (yo)',
    dailyHero: 'Daily Deal ti ṣí lónìí (yo stub)',
    openLobby: 'Ṣí lobby (yo)',
  },
  lobby: { ...en.lobby, title: 'Lobby (yo)', addBot: 'Fi bot kun (yo)' },
  property: { ...en.property, title: 'Estate Run (yo)', lagos: 'Pátákó Eko' },
}
