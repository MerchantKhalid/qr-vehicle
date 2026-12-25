ALTER TABLE "Vehicle" ADD COLUMN "adminDisabled" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "Conversation_vehicleId_idx" ON "Conversation"("vehicleId");
CREATE INDEX "Message_conversationId_idx" ON "Message"("conversationId");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE INDEX "Token_userId_idx" ON "Token"("userId");
