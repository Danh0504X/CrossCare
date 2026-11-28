ALTER TABLE "ServiceNotification" ADD COLUMN "proactive" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "SupportTicket" ADD COLUMN "resolvedAt" DATETIME;
ALTER TABLE "ProductContent" ADD COLUMN "localizationPassed" BOOLEAN;

CREATE TABLE "AccessReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reviewerId" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "compliant" BOOLEAN NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AccessReview_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "AccessReview_reference_key" ON "AccessReview"("reference");
CREATE INDEX "AccessReview_createdAt_idx" ON "AccessReview"("createdAt");

CREATE TABLE "KpiTarget" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "value" REAL NOT NULL,
    "updatedAt" DATETIME NOT NULL
);
