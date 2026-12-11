package main

import (
	"errors"
	"testing"
	"time"
)

func TestGameRound(t *testing.T) {
	var g game
	t0 := time.Now()

	if err := g.start(t0, 0); !errors.Is(err, errNoPlayers) {
		t.Fatalf("start sem jogadores: err = %v, quer errNoPlayers", err)
	}

	_ = g.join("a", "Ana")
	_ = g.join("b", "Bia")
	_ = g.join("c", "Caio")
	if !g.leave("c") {
		t.Fatal("leave no lobby deveria remover o jogador")
	}

	if err := g.start(t0, 3*time.Second); err != nil {
		t.Fatalf("start: %v", err)
	}
	if err := g.join("d", "Duda"); !errors.Is(err, errRoundStarted) {
		t.Fatalf("join após início: err = %v, quer errRoundStarted", err)
	}
	if g.leave("a") {
		t.Fatal("leave após o início não deveria remover o jogador")
	}

	if _, ok := g.finish("a", t0.Add(time.Second)); ok {
		t.Fatal("finish durante a contagem regressiva deveria ser ignorado")
	}
	if _, ok := g.finish("b", t0.Add(13*time.Second)); !ok {
		t.Fatal("finish de Bia deveria valer")
	}
	if _, ok := g.finish("b", t0.Add(20*time.Second)); ok {
		t.Fatal("finish duplicado deveria ser ignorado")
	}
	if g.allFinished() {
		t.Fatal("Ana ainda não terminou")
	}
	if _, ok := g.finish("a", t0.Add(18*time.Second)); !ok {
		t.Fatal("finish de Ana deveria valer")
	}
	if !g.allFinished() {
		t.Fatal("todos terminaram")
	}

	if !g.end() || g.end() {
		t.Fatal("end deveria valer só uma vez")
	}

	got := g.ranking()
	want := []RankingEntry{
		{Position: 1, PlayerID: "b", Name: "Bia", ElapsedMS: 10_000},
		{Position: 2, PlayerID: "a", Name: "Ana", ElapsedMS: 15_000},
	}
	if len(got) != len(want) {
		t.Fatalf("ranking = %+v, quer %+v", got, want)
	}
	for i := range want {
		if got[i] != want[i] {
			t.Errorf("ranking[%d] = %+v, quer %+v", i, got[i], want[i])
		}
	}
}

func TestCleanName(t *testing.T) {
	tests := map[string]string{
		"  Ana  ":                   "Ana",
		"":                          "",
		"Joãozinho da Silva Santos": "Joãozinho da Silva S",
	}
	for in, want := range tests {
		if got := cleanName(in); got != want {
			t.Errorf("cleanName(%q) = %q, quer %q", in, got, want)
		}
	}
}
