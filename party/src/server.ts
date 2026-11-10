import { routePartykitRequest, Server, type Connection } from 'partyserver'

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
  timerSec: number
}

const BOT_NAMES = ['Mama Put', 'Danfo Driver', 'Agbero', 'Suya King']

function roomCodeFromName(name: string) {
  return name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'NAIJA1'
}

/** PartyServer Durable Object room — binding name `Main` → party `main`. */
export class PlayNaijaRoom extends Server {
  state: RoomState = {
    code: 'NAIJA1',
    seats: [],
    hostId: null,
    status: 'lobby',
    game: 'cards',
    timerSec: 30,
  }

  onStart() {
    this.state.code = roomCodeFromName(this.name)
  }

  onConnect(conn: Connection) {
    if (!this.state.hostId) this.state.hostId = conn.id
    this.broadcastState()
  }

  onClose(conn: Connection) {
    const seat = this.state.seats.find((s) => s.id === conn.id)
    if (seat) seat.connected = false
    this.broadcastState()
  }

  onMessage(conn: Connection, message: string | ArrayBuffer) {
    if (typeof message !== 'string') return
    let data: {
      type: string
      name?: string
      game?: RoomState['game']
      timerSec?: number
    }
    try {
      data = JSON.parse(message)
    } catch {
      return
    }

    switch (data.type) {
      case 'sit': {
        if (this.state.seats.length >= 4) return
        if (this.state.seats.some((s) => s.id === conn.id)) return
        this.state.seats.push({
          id: conn.id,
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
      case 'set-timer': {
        if (data.timerSec && data.timerSec >= 10 && data.timerSec <= 120) {
          this.state.timerSec = data.timerSec
        }
        break
      }
      case 'start': {
        if (this.state.seats.length >= 2) this.state.status = 'playing'
        break
      }
      case 'sync': {
        // client asks for state — just broadcast
        break
      }
      default:
        return
    }

    this.broadcastState()
  }

  broadcastState() {
    this.broadcast(JSON.stringify({ type: 'state', state: this.state }))
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return (
      (await routePartykitRequest(request, env)) ||
      new Response('PlayNaija PartyServer — use /parties/main/:room', { status: 404 })
    )
  },
} satisfies ExportedHandler<Env>

type Env = {
  Main: DurableObjectNamespace<PlayNaijaRoom>
}
