-- CreateTable
CREATE TABLE "ligacoes_diarias" (
    "id" BIGSERIAL NOT NULL,
    "companyid" UUID NOT NULL,
    "conta_waba_id" UUID NOT NULL,
    "numero_id" UUID NOT NULL,
    "data" DATE NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "segundos" INTEGER NOT NULL,
    "custo" DECIMAL(14,6),
    "moeda" CHAR(3) NOT NULL,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "ligacoes_diarias_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ligacoes_diarias_companyid_data_idx" ON "ligacoes_diarias"("companyid", "data");

-- CreateIndex
CREATE UNIQUE INDEX "ligacoes_diarias_chave" ON "ligacoes_diarias"("numero_id", "data");

-- AddForeignKey
ALTER TABLE "ligacoes_diarias" ADD CONSTRAINT "ligacoes_diarias_conta_waba_id_fkey" FOREIGN KEY ("conta_waba_id") REFERENCES "conta_waba"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligacoes_diarias" ADD CONSTRAINT "ligacoes_diarias_numero_id_fkey" FOREIGN KEY ("numero_id") REFERENCES "numero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
