export const en = {
  brand: 'PlayNaija',
  tagline: 'Nigerian games. Night-market energy.',
  home: {
    dailyHero: "Today's Daily Deal is open",
    freePlay: 'Free Play',
    live: 'Play with Friends LIVE',
    quickMatch: 'Quick Match',
    hub: 'Game Hub',
    openLobby: 'Open lobby',
  },
  lobby: {
    title: 'Lobby',
    roomCode: 'Room code',
    inviteWhatsApp: 'Invite on WhatsApp',
    addBot: 'Add stall-holder bot',
    start: 'Start match',
    seats: 'Seats',
  },
  cards: {
    freePlay: 'Free Play',
    daily: 'Daily Deal',
    live: 'LIVE Table',
    quick: 'Quick Match',
    playCard: 'Play',
    draw: 'Draw',
    yourTurn: 'Your turn',
    share: 'Share score',
  },
  property: {
    title: 'Estate Run',
    lagos: 'Lagos Board',
    abuja: 'Abuja Board',
    ph: 'Port Harcourt Board',
    roll: 'Roll dice',
    buy: 'Buy plot',
    endTurn: 'End turn',
    panti: 'Panti',
  },
  ayo: {
    title: 'Ayo',
    sow: 'Sow',
    yourMove: 'Pick a pit',
  },
  snooker: {
    title: 'Snooker',
    aim: 'Aim',
    shoot: 'Shoot',
  },
  shop: {
    title: 'Shop',
    pass: 'Night Pass',
    coins: 'Coins',
    checkout: 'Pay with Paystack',
    mockSuccess: 'Mock purchase complete',
  },
  legal: {
    privacy: 'Privacy',
    terms: 'Terms',
  },
  sponsors: {
    title: 'Sponsors',
  },
  creators: {
    title: 'Creators',
  },
  ladder: {
    pikin: 'Pikin',
    legend: 'Legend',
  },
} as const

export type Messages = typeof en
