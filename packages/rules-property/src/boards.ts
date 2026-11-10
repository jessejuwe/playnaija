export type TileKind = 'go' | 'plot' | 'chance' | 'tax' | 'panti' | 'visit' | 'utility' | 'transit'

export type Tile = {
  id: string
  name: string
  kind: TileKind
  price?: number
  rent?: number[]
  color?: string
}

export type BoardId = 'lagos' | 'abuja' | 'ph'

const lagos: Tile[] = [
  { id: 'go', name: 'Start — CMS', kind: 'go' },
  { id: 'yaba', name: 'Yaba Tech Lane', kind: 'plot', price: 60, rent: [2, 10, 30, 90], color: 'brown' },
  { id: 'chance1', name: 'Slang Chance', kind: 'chance' },
  { id: 'surulere', name: 'Surulere Flat', kind: 'plot', price: 60, rent: [4, 20, 60, 180], color: 'brown' },
  { id: 'lightbill', name: 'NEPA Light Bill', kind: 'tax', price: 100 },
  { id: 'danfo', name: 'Danfo Terminal', kind: 'transit', price: 200, rent: [25, 50, 100, 200] },
  { id: 'ikeja', name: 'Ikeja GRA', kind: 'plot', price: 100, rent: [6, 30, 90, 270], color: 'sky' },
  { id: 'chance2', name: 'Slang Chance', kind: 'chance' },
  { id: 'maryland', name: 'Maryland Mall Road', kind: 'plot', price: 100, rent: [6, 30, 90, 270], color: 'sky' },
  { id: 'magodo', name: 'Magodo Phase 1', kind: 'plot', price: 120, rent: [8, 40, 100, 300], color: 'sky' },
  { id: 'visit', name: 'Just Visiting Panti', kind: 'visit' },
  { id: 'lekki1', name: 'Lekki Phase 1', kind: 'plot', price: 140, rent: [10, 50, 150, 450], color: 'pink' },
  { id: 'utility-water', name: 'Lagos Water Works', kind: 'utility', price: 150 },
  { id: 'ajak', name: 'Ajah Strip', kind: 'plot', price: 140, rent: [10, 50, 150, 450], color: 'pink' },
  { id: 'parkview', name: 'Parkview Estate', kind: 'plot', price: 160, rent: [12, 60, 180, 500], color: 'pink' },
  { id: 'brt', name: 'BRT Corridor', kind: 'transit', price: 200, rent: [25, 50, 100, 200] },
  { id: 'vi', name: 'Victoria Island', kind: 'plot', price: 180, rent: [14, 70, 200, 550], color: 'orange' },
  { id: 'chance3', name: 'Slang Chance', kind: 'chance' },
  { id: 'ikoyi', name: 'Ikoyi Crescent', kind: 'plot', price: 180, rent: [14, 70, 200, 550], color: 'orange' },
  { id: 'banana', name: 'Banana Island', kind: 'plot', price: 200, rent: [16, 80, 220, 600], color: 'orange' },
  { id: 'free', name: 'Mama Put Break', kind: 'go' },
  { id: 'oniru', name: 'Oniru Beach Plot', kind: 'plot', price: 220, rent: [18, 90, 250, 700], color: 'red' },
  { id: 'chance4', name: 'Slang Chance', kind: 'chance' },
  { id: 'eko', name: 'Eko Atlantic', kind: 'plot', price: 220, rent: [18, 90, 250, 700], color: 'red' },
  { id: 'admiralty', name: 'Admiralty Way', kind: 'plot', price: 240, rent: [20, 100, 300, 750], color: 'red' },
  { id: 'ferry', name: 'Lagoon Ferry', kind: 'transit', price: 200, rent: [25, 50, 100, 200] },
  { id: 'chevron', name: 'Chevron Drive', kind: 'plot', price: 260, rent: [22, 110, 330, 800], color: 'yellow' },
  { id: 'jakande', name: 'Jakande Estate', kind: 'plot', price: 260, rent: [22, 110, 330, 800], color: 'yellow' },
  { id: 'utility-power', name: 'Adire Power Co', kind: 'utility', price: 150 },
  { id: 'vgc', name: 'VGC Gate', kind: 'plot', price: 280, rent: [24, 120, 360, 850], color: 'yellow' },
  { id: 'panti', name: 'Go to Panti', kind: 'panti' },
  { id: 'museum', name: 'National Museum Rd', kind: 'plot', price: 300, rent: [26, 130, 390, 900], color: 'green' },
  { id: 'marina', name: 'Marina Tower', kind: 'plot', price: 300, rent: [26, 130, 390, 900], color: 'green' },
  { id: 'chance5', name: 'Slang Chance', kind: 'chance' },
  { id: 'broad', name: 'Broad Street Bank', kind: 'plot', price: 320, rent: [28, 150, 450, 1000], color: 'green' },
  { id: 'rail', name: 'Blue Line Rail', kind: 'transit', price: 200, rent: [25, 50, 100, 200] },
  { id: 'tax2', name: 'State Land Use Charge', kind: 'tax', price: 100 },
  { id: 'banana2', name: 'Parkview Penthouse', kind: 'plot', price: 350, rent: [35, 175, 500, 1100], color: 'blue' },
  { id: 'chance6', name: 'Slang Chance', kind: 'chance' },
  { id: 'island', name: 'Banana Island Manor', kind: 'plot', price: 400, rent: [50, 200, 600, 1400], color: 'blue' },
]

function remap(tiles: Tile[], city: string, renames: Record<string, string>): Tile[] {
  return tiles.map((t) => ({
    ...t,
    id: `${city}-${t.id}`,
    name: renames[t.id] ?? `${city.toUpperCase()} · ${t.name}`,
  }))
}

const abuja = remap(lagos, 'abuja', {
  go: 'Start — Eagle Square',
  yaba: 'Wuse Market Lane',
  surulere: 'Garki Model',
  ikeja: 'Maitama Drive',
  maryland: 'Asokoro Crescent',
  magodo: 'Jabi Lake View',
  lekki1: 'Guzape Hills',
  parkview: 'Katampe Extension',
  banana: 'Aso Rock View',
  panti: 'Go to Panti',
  island: 'Maitama Manor',
})

const ph = remap(lagos, 'ph', {
  go: 'Start — Mile 1',
  yaba: 'Diobu Quarters',
  surulere: 'Rumuola Road',
  ikeja: 'GRA Phase 2',
  maryland: 'Old GRA',
  magodo: 'Peter Odili Rd',
  lekki1: 'Trans-Amadi',
  parkview: 'Golf Estate',
  banana: 'Abuloma Waterfront',
  panti: 'Go to Panti',
  island: 'Abuloma Manor',
})

export const BOARDS: Record<BoardId, Tile[]> = { lagos, abuja, ph }

export const CHANCE_CARDS = [
  { id: 'okada', text: 'Okada rush — advance to Start, collect ₦200', effect: 'goto-go' as const },
  { id: 'nepa', text: 'NEPA took light — pay ₦50', effect: 'pay' as const, amount: 50 },
  { id: 'suya', text: 'Suya night profit — collect ₦75', effect: 'collect' as const, amount: 75 },
  { id: 'panti', text: 'Warrant! Go to Panti', effect: 'goto-panti' as const },
  { id: 'bank', text: 'Fictional Bank dividend — collect ₦100', effect: 'collect' as const, amount: 100 },
]
