// Servidor do Ranking em tempo real: cria sessões, sincroniza o cronômetro
// dos jogadores via WebSocket e guarda os tempos no PostgreSQL.
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"syscall"
	"time"
)

const countdown = 3 * time.Second

func main() {
	if err := run(); err != nil {
		slog.Error("servidor encerrado com erro", "err", err)
		os.Exit(1)
	}
}

func run() error {
	cfg := loadConfig()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	var st *store
	if cfg.DatabaseURL == "" {
		slog.Warn("DATABASE_URL não definida: os resultados não serão salvos")
	} else {
		var err error
		if st, err = openStore(ctx, cfg.DatabaseURL); err != nil {
			return err
		}
		defer st.close()
	}

	srv := &server{
		hub:         newHub(st, originHosts(cfg.CORSOrigins), countdown),
		store:       st,
		frontendURL: cfg.FrontendURL,
	}
	httpServer := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           srv.routes(cfg.CORSOrigins),
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		<-ctx.Done()
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = httpServer.Shutdown(shutdownCtx)
	}()

	slog.Info("servidor no ar", "addr", httpServer.Addr, "frontend", cfg.FrontendURL)
	if err := httpServer.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

// originHosts converte "https://site.com" em "site.com", o formato que o
// handshake do WebSocket usa para validar a origem.
func originHosts(origins []string) []string {
	hosts := make([]string, 0, len(origins))
	for _, o := range origins {
		if u, err := url.Parse(o); err == nil && u.Host != "" {
			hosts = append(hosts, u.Host)
		}
	}
	return hosts
}
