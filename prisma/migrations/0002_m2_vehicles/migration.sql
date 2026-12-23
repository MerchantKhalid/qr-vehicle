CREATE TYPE "VehicleType" AS ENUM ('CAR','MOTORCYCLE','SCOOTER','BICYCLE','VAN','TRUCK');
CREATE TABLE "Vehicle" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE, "type" "VehicleType" NOT NULL, "nickname" TEXT NOT NULL, "manufacturer" TEXT NOT NULL, "model" TEXT NOT NULL, "colour" TEXT NOT NULL, "registration" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "Vehicle_userId_idx" ON "Vehicle"("userId");
