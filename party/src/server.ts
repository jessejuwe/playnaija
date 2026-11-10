import type * as Party from 'partykit/server'

export type SeatState = {
  id: string
  name: string
  isBot: boolean
  connected: boolean
}

export type RoomState = {
  code: string
  seats: SeatState[]
  hostId: string | null
  status: 'lobby' | 'playing' | 'finished'
  game: 'cards' | 'property' | 'ayo' | 'snooker'
}

const BOT_NAMES = ['Mama Put', 'Danfo Driver', 'Agbero', 'Suya King']

function roomCodeFromId(id: string) {
  return id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'NAIJA1'
}

export default class PlayNaijaRoom implements Party.Server {
  state: RoomState

  constructor(readonly room: Party.Room) {
    this.state = {
      code: roomCodeFromId(room.id),
      seats: [],
      hostId: null,
      status: 'lobby',
      game: 'cards',
    }
  }

  onConnect(conn: Party.Connection) {
    if (!this.state.hostId) this.state.hostId = conn.id
    this.broadcast()
  }

  onClose(conn: Party.Connection) {
    const seat = this.state.seats.find((s) => s.id === conn.id)
    if (seat) seat.connected = false
    this.broadcast()
  }

  onMessage(message: string, sender: Party.Connection) {
    let data: { type: string; name?: string; game?: RoomState['game'] }
    try {
      data = JSON.parse(message)
    } catch {
      return
    }

    switch (data.type) {
      case 'sit': {
        if (this.state.seats.length >= 4) return
        if (this.state.seats.some((s) => s.id === sender.id)) return
        this.state.seats.push({
          id: sender.id,
          name: data.name?.trim() || `Player ${this.state.seats.length + 1}`,
          isBot: false,
          connected: true,
        })
        break
      }
      case 'add-bot': {
        if (this.state.seats.length >= 4) return
        const used = new Set(this.state.seats.map((s) => s.name))
        const name = BOT_NAMES.find((n) => !used.has(n)) ?? `Bot ${this.state.seats.length}`
        this.state.seats.push({
          id: `bot-${Date.now()}`,
          name,
          isBot: true,
          connected: true,
        })
        break
      }
      case 'set-game': {
        if (data.game) this.state.game = data.game
        break
      }
      case 'start': {
        if (this.state.seats.length >= 2) this.state.status = 'playing'
        break
      }
      default:
        return
    }

    this.broadcast()
  }

  broadcast() {
    this.room.broadcast(JSON.stringify({ type: 'state', state: this.state }))
  }
}

PlayNaijaRoom satisfies Party.Worker
