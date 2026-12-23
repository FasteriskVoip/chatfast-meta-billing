-- Número migrado entre WABAs: cada conta guarda a sua linha do mesmo número/dia.
DROP INDEX "consumo_diario_chave";
CREATE UNIQUE INDEX "consumo_diario_chave" ON "consumo_diario"("conta_waba_id", "numero_id", "data", "categoria", "tipo_preco", "pais", "tier");
DROP INDEX "mensagens_diarias_chave";
CREATE UNIQUE INDEX "mensagens_diarias_chave" ON "mensagens_diarias"("conta_waba_id", "numero_id", "data");
DROP INDEX "ligacoes_diarias_chave";
CREATE UNIQUE INDEX "ligacoes_diarias_chave" ON "ligacoes_diarias"("conta_waba_id", "numero_id", "data");
