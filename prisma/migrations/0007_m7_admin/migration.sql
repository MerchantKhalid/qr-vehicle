ALTER TABLE "User" ADD COLUMN "suspendedAt" TIMESTAMP(3);
CREATE TABLE "Report" ("id" TEXT PRIMARY KEY, "conversationId" TEXT NOT NULL REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE, "by" TEXT NOT NULL, "resolvedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE UNIQUE INDEX "Report_conversationId_by_key" ON "Report"("conversationId","by");
