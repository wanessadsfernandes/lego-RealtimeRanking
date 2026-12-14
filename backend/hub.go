package main

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

const (
	maxNameLength = 20
	sendBuffer    = 32
	writeTimeout  = 5 * time.Second
	saveTimeout   = 5 * time.Second
	emptyRoomTTL  = time.Minute
)

// msg é uma mensagem enviada do servidor para os clientes.
type msg map[string]any

// incoming é uma mensagem recebida de um cliente.
type incoming struct {
	Type string `json:"type"` // join | start_round | finish | end_round
	Name string `json:"name"`
}

// client é uma conexão WebSocket: o telão ou um jogador (quando playerID != "").
type client struct {
	conn     *websocket.Conn
	send     chan []byte
	playerID string
}

// room é uma sessão de jogo com suas conexões.
type room struct {
	id      string
	mu      sync.Mutex
	game    game
	clients map[*client]struct{}
	host    *client // o telão: primeira conexão da sala, a única que controla a rodada
	closed  bool
}

// Os métodos abaixo exigem r.mu travado.

func (r *room) sendTo(c *client, m msg) {
	data, err := json.Marshal(m)
	if err != nil {
		slog.Error("falha ao serializar mensagem", "err", err)
		return
	}
	select {
	case c.send <- data:
	default: // cliente lento demais: desconecta em vez de travar a sala
		r.drop(c)
	}
}

func (r *room) broadcast(m msg) {
	for c := range r.clients {
		r.sendTo(c, m)
	}
}

func (r *room) drop(c *client) {
	if _, ok := r.clients[c]; ok {
		delete(r.clients, c)
		close(c.send)
	}
}

func (r *room) lobbyMsg() msg {
	players := r.game.roster()
	return msg{"type": "lobby", "total_count": len(players), "players": players}
}

func (r *room) endRound() {
	if r.game.end() {
		r.broadcast(msg{"type": "round_finished", "ranking": r.game.ranking()})
	}
}

// hub guarda as salas ativas em memória.
type hub struct {
	mu        sync.Mutex
	rooms     map[string]*room
	store     *store   // nil quando não há banco configurado
	origins   []string // hosts aceitos no handshake do WebSocket
	countdown time.Duration
}

func newHub(st *store, origins []string, countdown time.Duration) *hub {
	return &hub{rooms: map[string]*room{}, store: st, origins: origins, countdown: countdown}
}

func (h *hub) createRoom() *room {
	h.mu.Lock()
	defer h.mu.Unlock()
	r := &room{id: randomID(4), clients: map[*client]struct{}{}}
	h.rooms[r.id] = r
	h.expireIfIdle(r)
	return r
}

// expireIfIdle descarta a sala se ela continuar sem conexões após emptyRoomTTL.
// A espera evita perder a sala numa reconexão rápida do telão.
func (h *hub) expireIfIdle(r *room) {
	time.AfterFunc(emptyRoomTTL, func() {
		h.mu.Lock()
		defer h.mu.Unlock()
		r.mu.Lock()
		defer r.mu.Unlock()
		if len(r.clients) == 0 && !r.closed {
			r.closed = true
			delete(h.rooms, r.id)
		}
	})
}

func (h *hub) room(id string) *room {
	h.mu.Lock()
	defer h.mu.Unlock()
	return h.rooms[id]
}

func (h *hub) serveWS(w http.ResponseWriter, r *http.Request) {
	conn, err := websocket.Accept(w, r, &websocket.AcceptOptions{OriginPatterns: h.origins})
	if err != nil {
		return // Accept já respondeu com o erro
	}
	ctx := r.Context()

	c := &client{conn: conn, send: make(chan []byte, sendBuffer)}
	rm := h.room(r.PathValue("id"))
	if rm == nil || !h.addClient(rm, c) {
		_ = wsjson.Write(ctx, conn, msg{"type": "error", "message": "Sessão não encontrada. Escaneie o QR Code novamente."})
		conn.Close(websocket.StatusPolicyViolation, "session not found")
		return
	}
	defer h.removeClient(rm, c)

	go c.writeLoop(ctx)

	for {
		var in incoming
		if err := wsjson.Read(ctx, conn, &in); err != nil {
			return
		}
		h.handle(rm, c, in)
	}
}

func (h *hub) addClient(rm *room, c *client) bool {
	rm.mu.Lock()
	defer rm.mu.Unlock()
	if rm.closed {
		return false
	}
	rm.clients[c] = struct{}{}
	if rm.host == nil {
		rm.host = c
	}

	// Informa o estado atual a quem acabou de chegar.
	if rm.game.phase == phaseLobby {
		rm.sendTo(c, rm.lobbyMsg())
	} else {
		rm.sendTo(c, errorMsg(userMessage(errRoundStarted)))
	}
	return true
}

func (h *hub) removeClient(rm *room, c *client) {
	rm.mu.Lock()
	defer rm.mu.Unlock()

	rm.drop(c)
	if c.playerID != "" && rm.game.leave(c.playerID) {
		rm.broadcast(rm.lobbyMsg())
	}
	if len(rm.clients) == 0 {
		h.expireIfIdle(rm)
	}
}

func (h *hub) handle(rm *room, c *client, in incoming) {
	rm.mu.Lock()
	defer rm.mu.Unlock()

	switch in.Type {
	case "join":
		if c.playerID != "" {
			return // já entrou (ex.: clique duplo)
		}
		name := cleanName(in.Name)
		if name == "" {
			rm.sendTo(c, errorMsg("Digite um nome para entrar."))
			return
		}
		id := randomID(8)
		if err := rm.game.join(id, name); err != nil {
			rm.sendTo(c, errorMsg(userMessage(err)))
			return
		}
		c.playerID = id
		rm.sendTo(c, msg{"type": "joined", "player_id": id})
		rm.broadcast(rm.lobbyMsg())

	case "start_round":
		if c != rm.host {
			return
		}
		if err := rm.game.start(time.Now(), h.countdown); err != nil {
			rm.sendTo(c, errorMsg(userMessage(err)))
			return
		}
		rm.broadcast(msg{"type": "round_started", "countdown_ms": h.countdown.Milliseconds()})

	case "finish":
		p, ok := rm.game.finish(c.playerID, time.Now())
		if !ok {
			return
		}
		rm.sendTo(c, msg{"type": "finished", "elapsed_ms": p.elapsed.Milliseconds()})
		finished, total := rm.game.progress()
		rm.broadcast(msg{"type": "progress", "finished_count": finished, "total_count": total})
		if h.store != nil {
			go h.saveResult(rm.id, p.name, p.elapsed)
		}
		if rm.game.allFinished() {
			rm.endRound()
		}

	case "end_round":
		if c == rm.host {
			rm.endRound()
		}
	}
}

func (h *hub) saveResult(sessionID, name string, elapsed time.Duration) {
	ctx, cancel := context.WithTimeout(context.Background(), saveTimeout)
	defer cancel()
	if err := h.store.save(ctx, sessionID, name, elapsed); err != nil {
		slog.Error("falha ao salvar resultado", "session", sessionID, "err", err)
	}
}

// writeLoop é o único lugar que escreve na conexão, garantindo a ordem das mensagens.
func (c *client) writeLoop(ctx context.Context) {
	for data := range c.send {
		wctx, cancel := context.WithTimeout(ctx, writeTimeout)
		err := c.conn.Write(wctx, websocket.MessageText, data)
		cancel()
		if err != nil {
			c.conn.CloseNow()
			return
		}
	}
	c.conn.Close(websocket.StatusNormalClosure, "")
}

func errorMsg(text string) msg {
	return msg{"type": "error", "message": text}
}

func userMessage(err error) string {
	switch {
	case errors.Is(err, errRoundStarted):
		return "A rodada já começou. Aguarde a próxima!"
	case errors.Is(err, errNoPlayers):
		return "Nenhum jogador na sala ainda."
	default:
		return "Algo deu errado. Tente novamente."
	}
}

func cleanName(name string) string {
	name = strings.TrimSpace(name)
	if utf8.RuneCountInString(name) > maxNameLength {
		name = strings.TrimSpace(string([]rune(name)[:maxNameLength]))
	}
	return name
}

func randomID(bytes int) string {
	b := make([]byte, bytes)
	_, _ = rand.Read(b) // crypto/rand.Read nunca retorna erro
	return hex.EncodeToString(b)
}
