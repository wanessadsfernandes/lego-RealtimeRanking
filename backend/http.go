package main

import (
	"encoding/json"
	"image/color"
	"log/slog"
	"net/http"
	"slices"
	"strconv"

	"github.com/skip2/go-qrcode"
)

const (
	defaultRankingLimit = 10
	maxRankingLimit     = 100
)

type server struct {
	hub         *hub
	store       *store // nil quando não há banco configurado
	frontendURL string
}

func (s *server) routes(corsOrigins []string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", s.health)
	mux.HandleFunc("POST /api/sessions", s.createSession)
	mux.HandleFunc("GET /api/sessions/{id}/qrcode", s.qrCode)
	mux.HandleFunc("GET /api/ranking", s.ranking)
	mux.HandleFunc("GET /ws/{id}", s.hub.serveWS)
	return withCORS(corsOrigins, mux)
}

func (s *server) health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (s *server) createSession(w http.ResponseWriter, _ *http.Request) {
	room := s.hub.createRoom()
	writeJSON(w, http.StatusCreated, map[string]string{
		"session_id": room.id,
		"join_url":   s.joinURL(room.id),
	})
}

func (s *server) qrCode(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if s.hub.room(id) == nil {
		http.Error(w, "sessão não encontrada", http.StatusNotFound)
		return
	}
	png, err := qrPNG(s.joinURL(id))
	if err != nil {
		slog.Error("falha ao gerar QR Code", "err", err)
		http.Error(w, "erro ao gerar QR Code", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "image/png")
	_, _ = w.Write(png)
}

// qrPNG gera o QR Code na cor da marca (navy sobre branco).
func qrPNG(url string) ([]byte, error) {
	q, err := qrcode.New(url, qrcode.Medium)
	if err != nil {
		return nil, err
	}
	q.ForegroundColor = color.RGBA{R: 0x16, G: 0x30, B: 0x5F, A: 0xFF}
	return q.PNG(512)
}

// ranking devolve os melhores tempos de todas as rodadas já jogadas.
func (s *server) ranking(w http.ResponseWriter, r *http.Request) {
	if s.store == nil {
		http.Error(w, "banco de dados não configurado", http.StatusServiceUnavailable)
		return
	}
	limit := defaultRankingLimit
	if v := r.URL.Query().Get("limit"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 1 || n > maxRankingLimit {
			http.Error(w, "limit deve ser um número entre 1 e 100", http.StatusBadRequest)
			return
		}
		limit = n
	}
	results, err := s.store.top(r.Context(), limit)
	if err != nil {
		slog.Error("falha ao consultar ranking", "err", err)
		http.Error(w, "erro ao consultar ranking", http.StatusInternalServerError)
		return
	}
	writeJSON(w, http.StatusOK, results)
}

func (s *server) joinURL(sessionID string) string {
	return s.frontendURL + "/jogar/" + sessionID
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func withCORS(origins []string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin != "" && slices.Contains(origins, origin) {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Add("Vary", "Origin")
			if r.Method == http.MethodOptions {
				w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
				w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
				w.WriteHeader(http.StatusNoContent)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}
