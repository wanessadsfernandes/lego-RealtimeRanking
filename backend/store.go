package main

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// O esquema mantém os nomes de colunas já usados em produção.
const schema = `
CREATE TABLE IF NOT EXISTS rankings (
	id             SERIAL PRIMARY KEY,
	session_id     VARCHAR NOT NULL,
	nome_jogador   VARCHAR NOT NULL,
	tempo_segundos DOUBLE PRECISION NOT NULL,
	criado_em      TIMESTAMPTZ DEFAULT now()
)`

const indexes = `CREATE INDEX IF NOT EXISTS ix_rankings_tempo_segundos ON rankings (tempo_segundos)`

// store persiste os resultados de todas as rodadas (ranking geral).
type store struct {
	pool *pgxpool.Pool
}

// SavedResult é um resultado salvo, como exposto em GET /api/ranking.
type SavedResult struct {
	Position  int       `json:"position"`
	Name      string    `json:"name"`
	ElapsedMS int64     `json:"elapsed_ms"`
	CreatedAt time.Time `json:"created_at"`
}

func openStore(ctx context.Context, databaseURL string) (*store, error) {
	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		return nil, fmt.Errorf("conectar ao banco: %w", err)
	}
	for _, stmt := range []string{schema, indexes} {
		if _, err := pool.Exec(ctx, stmt); err != nil {
			pool.Close()
			return nil, fmt.Errorf("criar tabela: %w", err)
		}
	}
	return &store{pool: pool}, nil
}

func (s *store) close() { s.pool.Close() }

func (s *store) save(ctx context.Context, sessionID, name string, elapsed time.Duration) error {
	_, err := s.pool.Exec(ctx,
		`INSERT INTO rankings (session_id, nome_jogador, tempo_segundos) VALUES ($1, $2, $3)`,
		sessionID, name, elapsed.Seconds())
	return err
}

func (s *store) top(ctx context.Context, limit int) ([]SavedResult, error) {
	rows, err := s.pool.Query(ctx,
		`SELECT nome_jogador, tempo_segundos, criado_em FROM rankings ORDER BY tempo_segundos LIMIT $1`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	results := []SavedResult{}
	for rows.Next() {
		var r SavedResult
		var seconds float64
		if err := rows.Scan(&r.Name, &seconds, &r.CreatedAt); err != nil {
			return nil, err
		}
		r.Position = len(results) + 1
		r.ElapsedMS = int64(seconds * 1000)
		results = append(results, r)
	}
	return results, rows.Err()
}
