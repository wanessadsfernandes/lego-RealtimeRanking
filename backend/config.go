package main

import (
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type config struct {
	Port        string
	FrontendURL string   // usado para montar o link do QR Code
	CORSOrigins []string // origens que podem chamar a API e abrir o WebSocket
	DatabaseURL string   // opcional: sem ele os resultados não são salvos
}

func loadConfig() config {
	_ = godotenv.Load() // o arquivo .env é opcional (útil em desenvolvimento)

	return config{
		Port:        getenv("PORT", "8000"),
		FrontendURL: strings.TrimRight(getenv("FRONTEND_URL", "http://localhost:5173"), "/"),
		CORSOrigins: splitList(getenv("CORS_ORIGINS", "http://localhost:5173,https://lego-realtime-ranking.vercel.app")),
		DatabaseURL: os.Getenv("DATABASE_URL"),
	}
}

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func splitList(s string) []string {
	var items []string
	for item := range strings.SplitSeq(s, ",") {
		if item = strings.TrimSpace(item); item != "" {
			items = append(items, strings.TrimRight(item, "/"))
		}
	}
	return items
}
