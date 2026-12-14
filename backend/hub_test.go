package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

// TestRoundOverWebSocket simula uma rodada completa: telão + dois jogadores.
func TestRoundOverWebSocket(t *testing.T) {
	srv := &server{hub: newHub(nil, nil, 0), frontendURL: "http://front"}
	ts := httptest.NewServer(srv.routes(nil))
	defer ts.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	res, err := http.Post(ts.URL+"/api/sessions", "", nil)
	if err != nil {
		t.Fatal(err)
	}
	var session struct {
		SessionID string `json:"session_id"`
		JoinURL   string `json:"join_url"`
	}
	if err := json.NewDecoder(res.Body).Decode(&session); err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if session.JoinURL != "http://front/jogar/"+session.SessionID {
		t.Fatalf("join_url = %q", session.JoinURL)
	}

	wsURL := "ws" + strings.TrimPrefix(ts.URL, "http") + "/ws/" + session.SessionID
	// O telão conecta primeiro e por isso é quem controla a rodada.
	telao := dial(ctx, t, wsURL)
	if got := expect(ctx, t, telao, "lobby")["total_count"]; got != 0.0 {
		t.Fatalf("total_count ao conectar = %v, quer 0", got)
	}
	ana := dial(ctx, t, wsURL)
	bia := dial(ctx, t, wsURL)

	send(ctx, t, ana, incoming{Type: "join", Name: " Ana "})
	anaID := expect(ctx, t, ana, "joined")["player_id"]
	expect(ctx, t, telao, "lobby")

	// Jogador não pode iniciar: se a rodada tivesse começado, Bia não conseguiria entrar.
	send(ctx, t, ana, incoming{Type: "start_round"})
	send(ctx, t, bia, incoming{Type: "join", Name: "Bia"})
	expect(ctx, t, bia, "joined")
	lobby := expect(ctx, t, telao, "lobby")
	if got := lobby["total_count"]; got != 2.0 {
		t.Fatalf("total_count = %v, quer 2", got)
	}
	if players := lobby["players"].([]any); players[0].(map[string]any)["name"] != "Ana" {
		t.Fatalf("players = %v, quer Ana primeiro", players)
	}

	send(ctx, t, telao, incoming{Type: "start_round"})
	expect(ctx, t, ana, "round_started")

	send(ctx, t, ana, incoming{Type: "finish"})
	if _, ok := expect(ctx, t, ana, "finished")["elapsed_ms"].(float64); !ok {
		t.Fatal("finished sem elapsed_ms")
	}
	expect(ctx, t, telao, "progress")
	send(ctx, t, bia, incoming{Type: "finish"})
	expect(ctx, t, telao, "progress")

	ranking := expect(ctx, t, telao, "round_finished")["ranking"].([]any)
	if len(ranking) != 2 {
		t.Fatalf("ranking com %d entradas, quer 2", len(ranking))
	}
	first := ranking[0].(map[string]any)
	if first["player_id"] != anaID || first["name"] != "Ana" {
		t.Fatalf("primeiro lugar = %v, quer Ana", first)
	}

	// Quem chega depois do início é avisado logo ao conectar.
	late := dial(ctx, t, wsURL)
	if got := expect(ctx, t, late, "error")["message"]; got != userMessage(errRoundStarted) {
		t.Fatalf("mensagem para quem chega atrasado = %v", got)
	}
}

func TestUnknownSession(t *testing.T) {
	srv := &server{hub: newHub(nil, nil, 0)}
	ts := httptest.NewServer(srv.routes(nil))
	defer ts.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	conn := dial(ctx, t, "ws"+strings.TrimPrefix(ts.URL, "http")+"/ws/naoexiste")
	expect(ctx, t, conn, "error")

	res, err := http.Get(ts.URL + "/api/sessions/naoexiste/qrcode")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusNotFound {
		t.Fatalf("qrcode de sessão inexistente: status %d, quer 404", res.StatusCode)
	}
}

func dial(ctx context.Context, t *testing.T, url string) *websocket.Conn {
	t.Helper()
	conn, _, err := websocket.Dial(ctx, url, nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	t.Cleanup(func() { conn.CloseNow() })
	return conn
}

func send(ctx context.Context, t *testing.T, conn *websocket.Conn, in incoming) {
	t.Helper()
	if err := wsjson.Write(ctx, conn, in); err != nil {
		t.Fatalf("write: %v", err)
	}
}

// expect lê mensagens até encontrar uma do tipo pedido.
func expect(ctx context.Context, t *testing.T, conn *websocket.Conn, typ string) map[string]any {
	t.Helper()
	for {
		var m map[string]any
		if err := wsjson.Read(ctx, conn, &m); err != nil {
			t.Fatalf("esperando %q: %v", typ, err)
		}
		if m["type"] == typ {
			return m
		}
	}
}
