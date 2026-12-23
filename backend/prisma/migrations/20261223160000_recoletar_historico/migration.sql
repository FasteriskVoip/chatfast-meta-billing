-- O sync descartava o custo de número que a Meta não lista mais, e o ciclo normal só reprocessa os últimos dias.
-- Sem histórico, o próximo sync de cada conta refaz o backfill (upsert: não duplica nem apaga o que já existe).
UPDATE "conta_waba" SET "historico_desde" = NULL;
