package main

import (
	"cmp"
	"errors"
	"slices"
	"time"
)

type phase int

const (
	phaseLobby    phase = iota // jogadores entrando
	phasePlaying               // contagem regressiva + cronômetro
	phaseFinished              // ranking publicado
)

var (
	errRoundStarted = errors.New("round already started")
	errNoPlayers    = errors.New("no players")
)

type player struct {
	id       string
	name     string
	elapsed  time.Duration
	finished bool
}

// RankingEntry é uma linha do ranking de uma rodada.
type RankingEntry struct {
	Position  int    `json:"position"`
	PlayerID  string `json:"player_id"`
	Name      string `json:"name"`
	ElapsedMS int64  `json:"elapsed_ms"`
}

// PlayerInfo identifica um jogador na sala de espera.
type PlayerInfo struct {
	PlayerID string `json:"player_id"`
	Name     string `json:"name"`
}

// game guarda o estado de uma rodada. Não é seguro para uso concorrente:
// quem chama é responsável pela sincronização.
type game struct {
	phase    phase
	players  []*player
	startsAt time.Time
}

func (g *game) join(id, name string) error {
	if g.phase != phaseLobby {
		return errRoundStarted
	}
	g.players = append(g.players, &player{id: id, name: name})
	return nil
}

// leave remove o jogador apenas antes do início da rodada; depois disso o
// resultado dele continua valendo mesmo que a conexão caia.
func (g *game) leave(id string) bool {
	if g.phase != phaseLobby {
		return false
	}
	i := slices.IndexFunc(g.players, func(p *player) bool { return p.id == id })
	if i < 0 {
		return false
	}
	g.players = slices.Delete(g.players, i, i+1)
	return true
}

// start inicia a rodada; o cronômetro passa a contar após o countdown.
func (g *game) start(now time.Time, countdown time.Duration) error {
	if g.phase != phaseLobby {
		return errRoundStarted
	}
	if len(g.players) == 0 {
		return errNoPlayers
	}
	g.phase = phasePlaying
	g.startsAt = now.Add(countdown)
	return nil
}

// finish registra o tempo do jogador. Retorna false quando não há nada a
// registrar: rodada fora de andamento, ainda na contagem regressiva, jogador
// desconhecido ou que já tinha terminado.
func (g *game) finish(id string, now time.Time) (*player, bool) {
	if g.phase != phasePlaying || now.Before(g.startsAt) {
		return nil, false
	}
	i := slices.IndexFunc(g.players, func(p *player) bool { return p.id == id })
	if i < 0 || g.players[i].finished {
		return nil, false
	}
	p := g.players[i]
	p.finished = true
	p.elapsed = now.Sub(g.startsAt)
	return p, true
}

// end encerra a rodada. Retorna false se ela não estava em andamento.
func (g *game) end() bool {
	if g.phase != phasePlaying {
		return false
	}
	g.phase = phaseFinished
	return true
}

// roster lista os jogadores na ordem em que entraram.
func (g *game) roster() []PlayerInfo {
	list := make([]PlayerInfo, len(g.players))
	for i, p := range g.players {
		list[i] = PlayerInfo{PlayerID: p.id, Name: p.name}
	}
	return list
}

func (g *game) progress() (finished, total int) {
	for _, p := range g.players {
		if p.finished {
			finished++
		}
	}
	return finished, len(g.players)
}

func (g *game) allFinished() bool {
	finished, total := g.progress()
	return total > 0 && finished == total
}

// ranking lista quem terminou, do menor para o maior tempo.
func (g *game) ranking() []RankingEntry {
	done := slices.DeleteFunc(slices.Clone(g.players), func(p *player) bool { return !p.finished })
	slices.SortStableFunc(done, func(a, b *player) int { return cmp.Compare(a.elapsed, b.elapsed) })

	entries := make([]RankingEntry, len(done))
	for i, p := range done {
		entries[i] = RankingEntry{
			Position:  i + 1,
			PlayerID:  p.id,
			Name:      p.name,
			ElapsedMS: p.elapsed.Milliseconds(),
		}
	}
	return entries
}
