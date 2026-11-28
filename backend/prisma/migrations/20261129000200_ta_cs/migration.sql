-- CreateTable
CREATE TABLE "ProductContent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "specifications" TEXT NOT NULL,
    "image" BLOB NOT NULL,
    "mime" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "byteLength" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "reviewNote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProductContent_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VisualVersion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "layout" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "VisualFeedback" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "issue" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VisualFeedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "VisualFeedback_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "ProductContent" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "VisualFeedback_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "VisualVersion" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SurveySetting" (
    "kind" TEXT NOT NULL PRIMARY KEY,
    "active" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "SurveyResponse" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "contextKey" TEXT NOT NULL,
    "orderId" TEXT,
    "ticketId" TEXT,
    "satisfaction" INTEGER NOT NULL,
    "effort" INTEGER,
    "answers" JSONB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SurveyResponse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SurveyResponse_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SurveyResponse_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "SupportTicket" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ServiceFeedback" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "orderId" TEXT,
    "subject" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "category" TEXT,
    "reply" TEXT,
    "taskTitle" TEXT,
    "outcome" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServiceFeedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ServiceFeedback_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ProductContent_productId_status_idx" ON "ProductContent"("productId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "VisualFeedback_userId_contentId_versionId_key" ON "VisualFeedback"("userId", "contentId", "versionId");

-- CreateIndex
CREATE INDEX "SurveyResponse_kind_idx" ON "SurveyResponse"("kind");

-- CreateIndex
CREATE UNIQUE INDEX "SurveyResponse_userId_kind_contextKey_key" ON "SurveyResponse"("userId", "kind", "contextKey");

-- CreateIndex
CREATE INDEX "ServiceFeedback_userId_createdAt_idx" ON "ServiceFeedback"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ServiceFeedback_orderId_idx" ON "ServiceFeedback"("orderId");

INSERT INTO "VisualVersion" ("id", "name", "layout", "active")
VALUES ('visual-detail-v1', 'Chi tiết sản phẩm', 'DETAIL', true);

INSERT INTO "SurveySetting" ("kind", "active") VALUES
  ('PURCHASE', true), ('SUPPORT', true), ('QUALITY', true);
