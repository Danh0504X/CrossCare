// Questionnaire registry. Items are addressed by stable research-variable codes
// (for example SEC2); answers are stored as { code: score } with the version id,
// so statistics and KPIs never depend on array position or display order.
//
// DEMO-2026-11 is illustrative wording created for the prototype. It is NOT the
// official thesis questionnaire. When the official instrument is provided, add a
// new version here (do not edit stored versions) and switch `activeQuestionnaireId`.

export type QuestionnaireItem = { id: string; group: string; text: string };
export type Questionnaire = {
  id: string;
  label: string;
  official: boolean;
  note: string;
  scale: { min: number; max: number };
  items: QuestionnaireItem[];
};

function items(groups: Record<string, string[]>): QuestionnaireItem[] {
  return Object.entries(groups).flatMap(([group, labels]) =>
    labels.map((text, index) => ({ id: group + (index + 1), group, text })),
  );
}

export const questionnaires: Record<string, Questionnaire> = {
  "DEMO-2026-11": {
    id: "DEMO-2026-11",
    label: "Bảng hỏi minh họa",
    official: false,
    note: "Câu chữ minh họa dùng cho trình diễn nguyên mẫu, không phải bảng hỏi chính thức của khóa luận. Kết quả không dùng làm dữ liệu nghiên cứu.",
    scale: { min: 1, max: 5 },
    items: items({
      RES: [
        "Dễ tìm kênh hỗ trợ",
        "Phản hồi nhanh khi cần giúp",
        "Được cập nhật chủ động",
        "Nhân viên hiểu yêu cầu",
        "Có phương án khi gặp vấn đề",
      ],
      REL: [
        "Thông tin đơn chính xác",
        "Nhận đúng sản phẩm",
        "Nhận đủ số lượng",
        "Cam kết dịch vụ được thực hiện",
        "Sai sót được xử lý đáng tin cậy",
      ],
      SEC: [
        "Hiểu mục đích dùng dữ liệu",
        "Cảm thấy an toàn khi cung cấp dữ liệu",
        "Dễ quản lý lựa chọn riêng tư",
        "Dữ liệu cá nhân được bảo vệ",
        "Dễ báo cáo sự cố an toàn",
      ],
      TIM: [
        "Dễ theo dõi tiến độ",
        "ETA được cập nhật kịp thời",
        "Đơn đến đúng hạn",
        "Phương thức giao phù hợp",
        "Được báo sớm khi có chậm trễ",
      ],
      TA: [
        "Hình ảnh sản phẩm rõ nét",
        "Thông tin tiếng Việt dễ hiểu",
        "Thông số và kích thước dễ tìm",
        "Bố cục dễ sử dụng",
        "Hình ảnh phù hợp nội dung sản phẩm",
      ],
    }),
  },
};

export const activeQuestionnaireId = "DEMO-2026-11";
export const activeQuestionnaire = questionnaires[activeQuestionnaireId];

export function questionnaireInfo(questionnaire = activeQuestionnaire) {
  const { id, label, official, note, scale } = questionnaire;
  return {
    id,
    label,
    official,
    note,
    scale,
    itemCount: questionnaire.items.length,
  };
}

/** Returns an error message, or null when answers cover exactly the version's item codes. */
export function validateAnswers(
  answers: Record<string, unknown>,
  questionnaire = activeQuestionnaire,
) {
  const expected = new Set(questionnaire.items.map((item) => item.id));
  const keys = Object.keys(answers);
  if (keys.length !== expected.size || keys.some((key) => !expected.has(key)))
    return "Câu trả lời phải gồm đúng các mã biến của bảng hỏi";
  const { min, max } = questionnaire.scale;
  if (
    Object.values(answers).some(
      (value) =>
        !Number.isInteger(value) ||
        (value as number) < min ||
        (value as number) > max,
    )
  )
    return "Điểm phải là số nguyên trong thang đo của bảng hỏi";
  return null;
}

/** Reads a stored answer by variable code. Non-object payloads are ignored. */
export function answerFor(answers: unknown, code: string): number | null {
  if (!answers || typeof answers !== "object" || Array.isArray(answers))
    return null;
  const value = (answers as Record<string, unknown>)[code];
  return typeof value === "number" ? value : null;
}

export function mean(values: number[]) {
  return values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : null;
}

type SurveyRow = {
  kind: "QUALITY" | "PURCHASE" | "SUPPORT";
  satisfaction: number;
  effort: number | null;
  answers: unknown;
  questionnaireVersion: string | null;
};

export function summarizeSurveys(
  responses: SurveyRow[],
  questionnaire = activeQuestionnaire,
) {
  const quality = responses.filter(
    (row) =>
      row.kind === "QUALITY" && row.questionnaireVersion === questionnaire.id,
  );
  const interactions = responses.filter((row) => row.kind !== "QUALITY");
  const effort = responses.flatMap((row) =>
    row.kind === "SUPPORT" && row.effort !== null ? [row.effort] : [],
  );
  return {
    questionnaire: questionnaireInfo(questionnaire),
    responses: responses.length,
    satisfactionMean: mean(responses.map((row) => row.satisfaction)),
    csat: interactions.length
      ? interactions.filter((row) => row.satisfaction >= 4).length /
        interactions.length
      : null,
    csatCount: interactions.length,
    ces: mean(effort),
    cesCount: effort.length,
    overall: mean(quality.map((row) => row.satisfaction)),
    overallCount: quality.length,
    variables: questionnaire.items.map((item) => {
      const scores = quality.flatMap((row) => {
        const value = answerFor(row.answers, item.id);
        return value === null ? [] : [value];
      });
      return { ...item, mean: mean(scores), count: scores.length };
    }),
  };
}
