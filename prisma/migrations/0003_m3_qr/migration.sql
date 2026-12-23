ALTER TABLE "Vehicle" ADD COLUMN "qrToken" TEXT NOT NULL DEFAULT replace((gen_random_uuid())::text, '-'::text, ''::text), ADD COLUMN "qrActive" BOOLEAN NOT NULL DEFAULT true;
CREATE UNIQUE INDEX "Vehicle_qrToken_key" ON "Vehicle"("qrToken");
