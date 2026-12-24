ALTER TABLE "Vehicle" ADD COLUMN "allowMessages" BOOLEAN NOT NULL DEFAULT true, ADD COLUMN "allowCalls" BOOLEAN NOT NULL DEFAULT true, ADD COLUMN "pausedUntil" TIMESTAMP(3);
ALTER TABLE "Conversation" ADD COLUMN "deviceHash" TEXT, ADD COLUMN "ipHash" TEXT;
CREATE TABLE "Block" ("id" TEXT NOT NULL, "vehicleId" TEXT NOT NULL, "deviceHash" TEXT NOT NULL, "ipHash" TEXT, "ipUntil" TIMESTAMP(3) NOT NULL, CONSTRAINT "Block_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Block_vehicleId_deviceHash_key" ON "Block"("vehicleId", "deviceHash");
ALTER TABLE "Block" ADD CONSTRAINT "Block_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
