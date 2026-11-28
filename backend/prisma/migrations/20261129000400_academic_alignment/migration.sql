-- Phase 08-B: questionnaire versioning and KPI code separation. Additive and lossless.

-- Record which questionnaire version produced each quality response.
ALTER TABLE "SurveyResponse" ADD COLUMN "questionnaireVersion" TEXT;

-- Existing quality responses were collected with the illustrative questionnaire
-- whose item order was RES1..RES5, REL1..REL5, SEC1..SEC5, TIM1..TIM5, TA1..TA5.
-- Re-key those positional arrays by variable code so no calculation depends on position.
UPDATE "SurveyResponse"
SET "answers" = json_object(
    'RES1', json_extract("answers", '$[0]'),
    'RES2', json_extract("answers", '$[1]'),
    'RES3', json_extract("answers", '$[2]'),
    'RES4', json_extract("answers", '$[3]'),
    'RES5', json_extract("answers", '$[4]'),
    'REL1', json_extract("answers", '$[5]'),
    'REL2', json_extract("answers", '$[6]'),
    'REL3', json_extract("answers", '$[7]'),
    'REL4', json_extract("answers", '$[8]'),
    'REL5', json_extract("answers", '$[9]'),
    'SEC1', json_extract("answers", '$[10]'),
    'SEC2', json_extract("answers", '$[11]'),
    'SEC3', json_extract("answers", '$[12]'),
    'SEC4', json_extract("answers", '$[13]'),
    'SEC5', json_extract("answers", '$[14]'),
    'TIM1', json_extract("answers", '$[15]'),
    'TIM2', json_extract("answers", '$[16]'),
    'TIM3', json_extract("answers", '$[17]'),
    'TIM4', json_extract("answers", '$[18]'),
    'TIM5', json_extract("answers", '$[19]'),
    'TA1', json_extract("answers", '$[20]'),
    'TA2', json_extract("answers", '$[21]'),
    'TA3', json_extract("answers", '$[22]'),
    'TA4', json_extract("answers", '$[23]'),
    'TA5', json_extract("answers", '$[24]')
  )
WHERE "kind" = 'QUALITY'
  AND json_valid("answers")
  AND json_type("answers") = 'array'
  AND json_array_length("answers") = 25;

UPDATE "SurveyResponse"
SET "questionnaireVersion" = 'DEMO-2026-11'
WHERE "kind" = 'QUALITY' AND "questionnaireVersion" IS NULL;

-- Operational KPI codes are distinct from research-variable codes (RES1 is a variable, KPI_RES01 a KPI).
UPDATE "KpiTarget" SET "id" = 'KPI_RES01' WHERE "id" = 'RES1' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_RES01');
UPDATE "KpiTarget" SET "id" = 'KPI_RES02' WHERE "id" = 'RES2' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_RES02');
UPDATE "KpiTarget" SET "id" = 'KPI_RES03' WHERE "id" = 'RES3' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_RES03');
UPDATE "KpiTarget" SET "id" = 'KPI_REL01' WHERE "id" = 'REL1' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_REL01');
UPDATE "KpiTarget" SET "id" = 'KPI_REL02' WHERE "id" = 'REL2' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_REL02');
UPDATE "KpiTarget" SET "id" = 'KPI_REL03' WHERE "id" = 'REL3' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_REL03');
UPDATE "KpiTarget" SET "id" = 'KPI_SEC01' WHERE "id" = 'SEC1' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_SEC01');
UPDATE "KpiTarget" SET "id" = 'KPI_SEC02' WHERE "id" = 'SEC2' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_SEC02');
UPDATE "KpiTarget" SET "id" = 'KPI_SEC03' WHERE "id" = 'SEC3' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_SEC03');
UPDATE "KpiTarget" SET "id" = 'KPI_TIM01' WHERE "id" = 'TIM1' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_TIM01');
UPDATE "KpiTarget" SET "id" = 'KPI_TIM02' WHERE "id" = 'TIM2' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_TIM02');
UPDATE "KpiTarget" SET "id" = 'KPI_TIM03' WHERE "id" = 'TIM3' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_TIM03');
UPDATE "KpiTarget" SET "id" = 'KPI_TA01' WHERE "id" = 'TA1' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_TA01');
UPDATE "KpiTarget" SET "id" = 'KPI_TA02' WHERE "id" = 'TA2' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_TA02');
UPDATE "KpiTarget" SET "id" = 'KPI_TA03' WHERE "id" = 'TA3' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_TA03');
UPDATE "KpiTarget" SET "id" = 'KPI_CS01' WHERE "id" = 'CS1' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_CS01');
UPDATE "KpiTarget" SET "id" = 'KPI_CS02' WHERE "id" = 'CS2' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_CS02');
UPDATE "KpiTarget" SET "id" = 'KPI_CS03' WHERE "id" = 'CS3' AND NOT EXISTS (SELECT 1 FROM "KpiTarget" WHERE "id" = 'KPI_CS03');
