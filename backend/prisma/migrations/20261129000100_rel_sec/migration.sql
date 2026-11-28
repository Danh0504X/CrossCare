ALTER TABLE "Order" ADD COLUMN "variant" TEXT;
ALTER TABLE "Order" ADD COLUMN "quantity" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "Order" ADD COLUMN "recipientRef" TEXT;

-- CreateTable
CREATE TABLE "OrderVerification" (
    "orderId" TEXT NOT NULL PRIMARY KEY,
    "sku" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "recipientRef" TEXT NOT NULL,
    "matches" BOOLEAN NOT NULL,
    "valid" BOOLEAN NOT NULL DEFAULT true,
    "checkedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrderVerification_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "OrderCorrection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "recipientRef" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrderCorrection_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "OrderReceipt" (
    "orderId" TEXT NOT NULL PRIMARY KEY,
    "result" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrderReceipt_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PrivacyPolicy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "purpose" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PrivacyConsent" (
    "userId" TEXT NOT NULL,
    "policyId" TEXT NOT NULL,
    "allowed" BOOLEAN NOT NULL,
    "updatedAt" DATETIME NOT NULL,

    PRIMARY KEY ("userId", "policyId"),
    CONSTRAINT "PrivacyConsent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PrivacyConsent_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "PrivacyPolicy" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SecurityIncident" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reporterId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'REPORTED',
    "outcome" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SecurityIncident_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "OrderCorrection_orderId_createdAt_idx" ON "OrderCorrection"("orderId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PrivacyPolicy_purpose_version_key" ON "PrivacyPolicy"("purpose", "version");

-- CreateIndex
CREATE INDEX "PrivacyConsent_policyId_allowed_idx" ON "PrivacyConsent"("policyId", "allowed");

-- CreateIndex
CREATE INDEX "SecurityIncident_reporterId_createdAt_idx" ON "SecurityIncident"("reporterId", "createdAt");

INSERT INTO "PrivacyPolicy" ("id", "purpose", "version", "title", "description") VALUES
  ('privacy-service-v1', 'SERVICE', 1, 'Xử lý đơn hàng và hỗ trợ', 'Dùng thông tin trong hệ thống demo để theo dõi đơn, xác minh giao hàng và xử lý yêu cầu hỗ trợ.'),
  ('privacy-analytics-v1', 'ANALYTICS', 1, 'Đo lường chất lượng dịch vụ', 'Ghi nhận lựa chọn dùng dữ liệu dịch vụ để tổng hợp chất lượng trong môi trường mô phỏng.'),
  ('privacy-updates-v1', 'UPDATES', 1, 'Cập nhật cải tiến dịch vụ', 'Ghi nhận lựa chọn nhận nội dung cập nhật về các thay đổi dịch vụ trong môi trường mô phỏng.');
