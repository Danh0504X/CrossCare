export const Role = {
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  SUPPORT_STAFF: "SUPPORT_STAFF",
  LOGISTICS_PARTNER: "LOGISTICS_PARTNER",
  CUSTOMER: "CUSTOMER",
} as const;
export type Role = keyof typeof Role;
export const OrderStatus = {
  CONFIRMED: "CONFIRMED",
  IN_TRANSIT: "IN_TRANSIT",
  DELIVERED: "DELIVERED",
} as const;
export type OrderStatus = keyof typeof OrderStatus;
export const DeliveryMethod = {
  STANDARD: "STANDARD",
  EXPRESS: "EXPRESS",
  PICKUP: "PICKUP",
} as const;
export type DeliveryMethod = keyof typeof DeliveryMethod;
export const ReviewStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;
export type ReviewStatus = keyof typeof ReviewStatus;
export const TicketStatus = {
  OPEN: "OPEN",
  ACCEPTED: "ACCEPTED",
  RESOLVED: "RESOLVED",
} as const;
export type TicketStatus = keyof typeof TicketStatus;
// KPI-02: the service failure a ticket was opened for, recorded at creation.
export const TicketIncident = {
  DELAY: "DELAY",
  VERIFICATION: "VERIFICATION",
  RECEIPT: "RECEIPT",
} as const;
export type TicketIncident = keyof typeof TicketIncident;
export const RecoveryKind = {
  RETURN: "RETURN",
  RESHIP: "RESHIP",
  REFUND: "REFUND",
} as const;
export type RecoveryKind = keyof typeof RecoveryKind;
export const RecoveryStatus = {
  PROPOSED: "PROPOSED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  ACCEPTED: "ACCEPTED",
  DECLINED: "DECLINED",
} as const;
export type RecoveryStatus = keyof typeof RecoveryStatus;
export const ReceiptResult = {
  CORRECT: "CORRECT",
  WRONG: "WRONG",
  MISSING: "MISSING",
} as const;
export type ReceiptResult = keyof typeof ReceiptResult;
export const PrivacyPurpose = {
  SERVICE: "SERVICE",
  ANALYTICS: "ANALYTICS",
  UPDATES: "UPDATES",
} as const;
export type PrivacyPurpose = keyof typeof PrivacyPurpose;
export const SecurityIncidentStatus = {
  REPORTED: "REPORTED",
  INVESTIGATING: "INVESTIGATING",
  VERIFIED: "VERIFIED",
  DISMISSED: "DISMISSED",
} as const;
export type SecurityIncidentStatus = keyof typeof SecurityIncidentStatus;
export const ContentStatus = {
  DRAFT: "DRAFT",
  PUBLISHED: "PUBLISHED",
  REJECTED: "REJECTED",
  ARCHIVED: "ARCHIVED",
} as const;
export type ContentStatus = keyof typeof ContentStatus;
export const VisualLayout = { COMPACT: "COMPACT", DETAIL: "DETAIL" } as const;
export type VisualLayout = keyof typeof VisualLayout;
export const VisualIssue = {
  NONE: "NONE",
  BLURRY: "BLURRY",
  UNCLEAR: "UNCLEAR",
} as const;
export type VisualIssue = keyof typeof VisualIssue;
export const SurveyKind = {
  PURCHASE: "PURCHASE",
  SUPPORT: "SUPPORT",
  QUALITY: "QUALITY",
} as const;
export type SurveyKind = keyof typeof SurveyKind;
export const FeedbackCategory = {
  RES: "RES",
  REL: "REL",
  SEC: "SEC",
  TIM: "TIM",
  TA: "TA",
  OTHER: "OTHER",
} as const;
export type FeedbackCategory = keyof typeof FeedbackCategory;

export type VerificationSnapshot = {
  sku: string;
  variant: string;
  quantity: number;
  recipientRef: string;
  matches: boolean;
  checkedAt: Date;
  differences?: string[];
};

export interface Models {
  user: {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
    role: Role;
    isActive: boolean;
    customer: Models["customer"] | null;
    supportOrders: Models["order"][];
    logisticsOrders: Models["order"][];
    tickets: Models["supportTicket"][];
    messages: Models["ticketMessage"][];
    notifications: Models["serviceNotification"][];
    consents: Models["privacyConsent"][];
    securityIncidents: Models["securityIncident"][];
    visualFeedback: Models["visualFeedback"][];
    surveys: Models["surveyResponse"][];
    serviceFeedback: Models["serviceFeedback"][];
    accessReviews: Models["accessReview"][];
  };
  customer: {
    id: string;
    userId: string;
    user: Models["user"];
    orders: Models["order"][];
  };
  seller: {
    id: string;
    name: string;
    isActive: boolean;
    products: Models["product"][];
  };
  product: {
    id: string;
    sku: string;
    name: string;
    isActive: boolean;
    sellerId: string;
    seller: Models["seller"];
    orders: Models["order"][];
    contents: Models["productContent"][];
  };
  order: {
    id: string;
    customerId: string;
    customer: Models["customer"];
    productId: string;
    product: Models["product"];
    supportId: string | null;
    support: Models["user"] | null;
    logisticsId: string | null;
    logistics: Models["user"] | null;
    status: OrderStatus;
    totalVnd: number;
    createdAt: Date;
    estimatedDeliveryAt: Date | null;
    committedDeliveryAt: Date | null;
    route: string | null;
    deliveredAt: Date | null;
    neededBy: Date | null;
    delayAlertId: string | null;
    delayAlertRaisedAt: Date | null;
    delayAlertActive: boolean;
    delayTicketId: string | null;
    deliveryMethod: DeliveryMethod;
    variant: string | null;
    quantity: number;
    recipientRef: string | null;
    verification: Models["orderVerification"] | null;
    corrections: Models["orderCorrection"][];
    receipt: Models["orderReceipt"] | null;
    surveys: Models["surveyResponse"][];
    serviceFeedback: Models["serviceFeedback"][];
    shipmentEvents: Models["shipmentEvent"][];
    deliveryRequests: Models["deliveryRequest"][];
    tickets: Models["supportTicket"][];
    notifications: Models["serviceNotification"][];
  };
  shipmentEvent: {
    id: string;
    orderId: string;
    order: Models["order"];
    status: OrderStatus;
    detail: string;
    occurredAt: Date;
  };
  deliveryRequest: {
    id: string;
    orderId: string;
    order: Models["order"];
    method: DeliveryMethod;
    status: ReviewStatus;
    createdAt: Date;
  };
  supportTicket: {
    id: string;
    orderId: string;
    order: Models["order"];
    assigneeId: string | null;
    assignee: Models["user"] | null;
    subject: string;
    incident: TicketIncident | null;
    status: TicketStatus;
    resolvedAt: Date | null;
    createdAt: Date;
    messages: Models["ticketMessage"][];
    options: Models["recoveryOption"][];
    surveys: Models["surveyResponse"][];
  };
  ticketMessage: {
    id: string;
    ticketId: string;
    ticket: Models["supportTicket"];
    authorId: string;
    author: Models["user"];
    text: string;
    evidence: boolean;
    image: Buffer | null;
    imageMime: string | null;
    createdAt: Date;
  };
  recoveryOption: {
    id: string;
    ticketId: string;
    ticket: Models["supportTicket"];
    kind: RecoveryKind;
    description: string;
    costVnd: number;
    status: RecoveryStatus;
    createdAt: Date;
  };
  serviceNotification: {
    id: string;
    surveyKind: string | null;
    delayAlertId: string | null;
    relDestination: "VERIFICATION" | "HANDOFF" | null;
    ticketId: string | null;
    feedbackId: string | null;
    incidentId: string | null;
    shipmentLink: boolean;
    recipientId: string;
    recipient: Models["user"];
    orderId: string | null;
    order: Models["order"] | null;
    text: string;
    proactive: boolean;
    createdAt: Date;
    readAt: Date | null;
  };
  orderVerification: {
    orderId: string;
    order: Models["order"];
    sku: string;
    variant: string;
    quantity: number;
    recipientRef: string;
    matches: boolean;
    valid: boolean;
    checkedAt: Date;
    alertActive: boolean;
    alertTicketId: string | null;
    history: VerificationSnapshot[] | null;
  };
  orderCorrection: {
    id: string;
    orderId: string;
    order: Models["order"];
    variant: string;
    quantity: number;
    recipientRef: string;
    status: ReviewStatus;
    createdAt: Date;
  };
  orderReceipt: {
    orderId: string;
    order: Models["order"];
    result: ReceiptResult;
    detail: string;
    reviewStatus: "PENDING" | "VERIFIED" | "DISMISSED" | null;
    reviewedAt: Date | null;
    reviewedById: string | null;
    reviewNote: string | null;
    ticketId: string | null;
    createdAt: Date;
  };
  privacyPolicy: {
    id: string;
    purpose: PrivacyPurpose;
    version: number;
    title: string;
    description: string;
    createdAt: Date;
    consents: Models["privacyConsent"][];
  };
  privacyConsent: {
    userId: string;
    user: Models["user"];
    policyId: string;
    policy: Models["privacyPolicy"];
    allowed: boolean;
    updatedAt: Date;
  };
  securityIncident: {
    id: string;
    reporterId: string;
    reporter: Models["user"];
    subject: string;
    description: string;
    status: SecurityIncidentStatus;
    outcome: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
  productContent: {
    id: string;
    productId: string;
    product: Models["product"];
    title: string;
    description: string;
    specifications: string;
    image: Buffer;
    mime: string;
    width: number;
    height: number;
    byteLength: number;
    status: ContentStatus;
    reviewNote: string | null;
    localizationPassed: boolean | null;
    createdAt: Date;
    feedback: Models["visualFeedback"][];
  };
  visualVersion: {
    id: string;
    name: string;
    layout: VisualLayout;
    active: boolean;
    createdAt: Date;
    feedback: Models["visualFeedback"][];
  };
  visualFeedback: {
    id: string;
    userId: string;
    user: Models["user"];
    contentId: string;
    content: Models["productContent"];
    versionId: string;
    version: Models["visualVersion"];
    score: number;
    issue: VisualIssue;
    note: string;
    createdAt: Date;
  };
  surveySetting: {
    kind: SurveyKind;
    active: boolean;
  };
  surveyResponse: {
    id: string;
    userId: string;
    user: Models["user"];
    kind: SurveyKind;
    contextKey: string;
    orderId: string | null;
    order: Models["order"] | null;
    ticketId: string | null;
    ticket: Models["supportTicket"] | null;
    satisfaction: number;
    effort: number | null;
    answers: unknown | null;
    questionnaireVersion: string | null;
    createdAt: Date;
  };
  serviceFeedback: {
    id: string;
    userId: string;
    user: Models["user"];
    orderId: string | null;
    order: Models["order"] | null;
    subject: string;
    detail: string;
    needsReview: boolean;
    surveyResponseId: string | null;
    category: FeedbackCategory | null;
    reply: string | null;
    taskTitle: string | null;
    outcome: string | null;
    createdAt: Date;
  };
  accessReview: {
    id: string;
    reviewerId: string;
    reviewer: Models["user"];
    reference: string;
    compliant: boolean;
    note: string;
    createdAt: Date;
  };
  kpiTarget: {
    id: string;
    value: number;
    updatedAt: Date;
  };
  shippingOption: {
    method: DeliveryMethod;
    days: number;
    feeVnd: number;
    active: boolean;
    updatedAt: Date;
  };
}

export const modelDefinitions = {
  user: {
    fields: {
      id: { type: "String" },
      email: { type: "String" },
      name: { type: "String" },
      passwordHash: { type: "String" },
      role: {
        type: "String",
        enum: [
          "ADMIN",
          "MANAGER",
          "SUPPORT_STAFF",
          "LOGISTICS_PARTNER",
          "CUSTOMER",
        ],
      },
      isActive: { type: "Boolean", default: "true" },
    },
    relations: {
      customer: {
        model: "customer",
        local: "id",
        foreign: "userId",
        many: false,
        inverse: true,
      },
      supportOrders: {
        model: "order",
        local: "id",
        foreign: "supportId",
        many: true,
        inverse: true,
      },
      logisticsOrders: {
        model: "order",
        local: "id",
        foreign: "logisticsId",
        many: true,
        inverse: true,
      },
      tickets: {
        model: "supportTicket",
        local: "id",
        foreign: "assigneeId",
        many: true,
        inverse: true,
      },
      messages: {
        model: "ticketMessage",
        local: "id",
        foreign: "authorId",
        many: true,
        inverse: true,
      },
      notifications: {
        model: "serviceNotification",
        local: "id",
        foreign: "recipientId",
        many: true,
        inverse: true,
      },
      consents: {
        model: "privacyConsent",
        local: "id",
        foreign: "userId",
        many: true,
        inverse: true,
      },
      securityIncidents: {
        model: "securityIncident",
        local: "id",
        foreign: "reporterId",
        many: true,
        inverse: true,
      },
      visualFeedback: {
        model: "visualFeedback",
        local: "id",
        foreign: "userId",
        many: true,
        inverse: true,
      },
      surveys: {
        model: "surveyResponse",
        local: "id",
        foreign: "userId",
        many: true,
        inverse: true,
      },
      serviceFeedback: {
        model: "serviceFeedback",
        local: "id",
        foreign: "userId",
        many: true,
        inverse: true,
      },
      accessReviews: {
        model: "accessReview",
        local: "id",
        foreign: "reviewerId",
        many: true,
        inverse: true,
      },
    },
    indexes: [
      { fields: ["id"], unique: true },
      { fields: ["email"], unique: true },
    ],
  },
  customer: {
    fields: {
      id: { type: "String" },
      userId: { type: "String" },
    },
    relations: {
      user: { model: "user", local: "userId", foreign: "id", many: false },
      orders: {
        model: "order",
        local: "id",
        foreign: "customerId",
        many: true,
        inverse: true,
      },
    },
    indexes: [
      { fields: ["id"], unique: true },
      { fields: ["userId"], unique: true },
    ],
  },
  seller: {
    fields: {
      id: { type: "String" },
      name: { type: "String" },
      isActive: { type: "Boolean", default: "true" },
    },
    relations: {
      products: {
        model: "product",
        local: "id",
        foreign: "sellerId",
        many: true,
        inverse: true,
      },
    },
    indexes: [{ fields: ["id"], unique: true }],
  },
  product: {
    fields: {
      id: { type: "String" },
      sku: { type: "String" },
      name: { type: "String" },
      isActive: { type: "Boolean", default: "true" },
      sellerId: { type: "String" },
    },
    relations: {
      seller: {
        model: "seller",
        local: "sellerId",
        foreign: "id",
        many: false,
      },
      orders: {
        model: "order",
        local: "id",
        foreign: "productId",
        many: true,
        inverse: true,
      },
      contents: {
        model: "productContent",
        local: "id",
        foreign: "productId",
        many: true,
        inverse: true,
      },
    },
    indexes: [
      { fields: ["id"], unique: true },
      { fields: ["sku"], unique: true },
    ],
  },
  order: {
    fields: {
      id: { type: "String" },
      customerId: { type: "String" },
      productId: { type: "String" },
      supportId: { type: "String", nullable: true },
      logisticsId: { type: "String", nullable: true },
      status: {
        type: "String",
        enum: ["CONFIRMED", "IN_TRANSIT", "DELIVERED"],
      },
      totalVnd: { type: "Number" },
      createdAt: { type: "Date", default: "now()" },
      estimatedDeliveryAt: { type: "Date", nullable: true },
      committedDeliveryAt: { type: "Date", nullable: true },
      route: { type: "String", nullable: true },
      deliveredAt: { type: "Date", nullable: true },
      neededBy: { type: "Date", nullable: true },
      delayAlertId: { type: "String", nullable: true },
      delayAlertRaisedAt: { type: "Date", nullable: true },
      delayAlertActive: { type: "Boolean", default: "false" },
      delayTicketId: { type: "String", nullable: true },
      deliveryMethod: {
        type: "String",
        enum: ["STANDARD", "EXPRESS", "PICKUP"],
        default: "STANDARD",
      },
      variant: { type: "String", nullable: true },
      quantity: { type: "Number", default: "1" },
      recipientRef: { type: "String", nullable: true },
    },
    relations: {
      customer: {
        model: "customer",
        local: "customerId",
        foreign: "id",
        many: false,
      },
      product: {
        model: "product",
        local: "productId",
        foreign: "id",
        many: false,
      },
      support: {
        model: "user",
        local: "supportId",
        foreign: "id",
        many: false,
      },
      logistics: {
        model: "user",
        local: "logisticsId",
        foreign: "id",
        many: false,
      },
      verification: {
        model: "orderVerification",
        local: "id",
        foreign: "orderId",
        many: false,
        inverse: true,
      },
      corrections: {
        model: "orderCorrection",
        local: "id",
        foreign: "orderId",
        many: true,
        inverse: true,
      },
      receipt: {
        model: "orderReceipt",
        local: "id",
        foreign: "orderId",
        many: false,
        inverse: true,
      },
      surveys: {
        model: "surveyResponse",
        local: "id",
        foreign: "orderId",
        many: true,
        inverse: true,
      },
      serviceFeedback: {
        model: "serviceFeedback",
        local: "id",
        foreign: "orderId",
        many: true,
        inverse: true,
      },
      shipmentEvents: {
        model: "shipmentEvent",
        local: "id",
        foreign: "orderId",
        many: true,
        inverse: true,
      },
      deliveryRequests: {
        model: "deliveryRequest",
        local: "id",
        foreign: "orderId",
        many: true,
        inverse: true,
      },
      tickets: {
        model: "supportTicket",
        local: "id",
        foreign: "orderId",
        many: true,
        inverse: true,
      },
      notifications: {
        model: "serviceNotification",
        local: "id",
        foreign: "orderId",
        many: true,
        inverse: true,
      },
    },
    indexes: [
      { fields: ["customerId"], unique: false },
      { fields: ["supportId"], unique: false },
      { fields: ["logisticsId"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  shipmentEvent: {
    fields: {
      id: { type: "String", default: "cuid()" },
      orderId: { type: "String" },
      status: {
        type: "String",
        enum: ["CONFIRMED", "IN_TRANSIT", "DELIVERED"],
      },
      detail: { type: "String" },
      occurredAt: { type: "Date", default: "now()" },
    },
    relations: {
      order: { model: "order", local: "orderId", foreign: "id", many: false },
    },
    indexes: [
      { fields: ["orderId", "occurredAt"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  deliveryRequest: {
    fields: {
      id: { type: "String", default: "cuid()" },
      orderId: { type: "String" },
      method: { type: "String", enum: ["STANDARD", "EXPRESS", "PICKUP"] },
      status: {
        type: "String",
        enum: ["PENDING", "APPROVED", "REJECTED"],
        default: "PENDING",
      },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      order: { model: "order", local: "orderId", foreign: "id", many: false },
    },
    indexes: [
      { fields: ["orderId", "createdAt"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  supportTicket: {
    fields: {
      id: { type: "String", default: "cuid()" },
      orderId: { type: "String" },
      assigneeId: { type: "String", nullable: true },
      subject: { type: "String" },
      incident: {
        type: "String",
        enum: ["DELAY", "VERIFICATION", "RECEIPT"],
        nullable: true,
      },
      status: {
        type: "String",
        enum: ["OPEN", "ACCEPTED", "RESOLVED"],
        default: "OPEN",
      },
      resolvedAt: { type: "Date", nullable: true },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      order: { model: "order", local: "orderId", foreign: "id", many: false },
      assignee: {
        model: "user",
        local: "assigneeId",
        foreign: "id",
        many: false,
      },
      messages: {
        model: "ticketMessage",
        local: "id",
        foreign: "ticketId",
        many: true,
        inverse: true,
      },
      options: {
        model: "recoveryOption",
        local: "id",
        foreign: "ticketId",
        many: true,
        inverse: true,
      },
      surveys: {
        model: "surveyResponse",
        local: "id",
        foreign: "ticketId",
        many: true,
        inverse: true,
      },
    },
    indexes: [
      { fields: ["orderId"], unique: false },
      { fields: ["assigneeId"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  ticketMessage: {
    fields: {
      id: { type: "String", default: "cuid()" },
      ticketId: { type: "String" },
      authorId: { type: "String" },
      text: { type: "String" },
      evidence: { type: "Boolean", default: "false" },
      image: { type: "Buffer", nullable: true },
      imageMime: {
        type: "String",
        nullable: true,
        enum: ["image/png", "image/jpeg"],
      },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      ticket: {
        model: "supportTicket",
        local: "ticketId",
        foreign: "id",
        many: false,
      },
      author: { model: "user", local: "authorId", foreign: "id", many: false },
    },
    indexes: [
      { fields: ["ticketId", "createdAt"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  recoveryOption: {
    fields: {
      id: { type: "String", default: "cuid()" },
      ticketId: { type: "String" },
      kind: { type: "String", enum: ["RETURN", "RESHIP", "REFUND"] },
      description: { type: "String" },
      costVnd: { type: "Number" },
      status: {
        type: "String",
        enum: ["PROPOSED", "APPROVED", "REJECTED", "ACCEPTED", "DECLINED"],
        default: "PROPOSED",
      },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      ticket: {
        model: "supportTicket",
        local: "ticketId",
        foreign: "id",
        many: false,
      },
    },
    indexes: [
      { fields: ["ticketId", "createdAt"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  serviceNotification: {
    fields: {
      id: { type: "String", default: "cuid()" },
      surveyKind: { type: "String", nullable: true },
      delayAlertId: { type: "String", nullable: true },
      recipientId: { type: "String" },
      relDestination: {
        type: "String",
        nullable: true,
        enum: ["VERIFICATION", "HANDOFF"],
      },
      ticketId: { type: "String", nullable: true },
      feedbackId: { type: "String", nullable: true },
      incidentId: { type: "String", nullable: true },
      shipmentLink: { type: "Boolean", default: "false" },
      orderId: { type: "String", nullable: true },
      text: { type: "String" },
      proactive: { type: "Boolean", default: "false" },
      createdAt: { type: "Date", default: "now()" },
      readAt: { type: "Date", nullable: true },
    },
    relations: {
      recipient: {
        model: "user",
        local: "recipientId",
        foreign: "id",
        many: false,
      },
      order: { model: "order", local: "orderId", foreign: "id", many: false },
    },
    indexes: [
      { fields: ["recipientId", "createdAt"], unique: false },
      { fields: ["recipientId", "readAt"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  orderVerification: {
    fields: {
      orderId: { type: "String" },
      alertActive: { type: "Boolean", default: "false" },
      alertTicketId: { type: "String", nullable: true },
      history: { type: "Json", nullable: true },
      sku: { type: "String" },
      variant: { type: "String" },
      quantity: { type: "Number" },
      recipientRef: { type: "String" },
      matches: { type: "Boolean" },
      valid: { type: "Boolean", default: "true" },
      checkedAt: { type: "Date", default: "now()" },
    },
    relations: {
      order: { model: "order", local: "orderId", foreign: "id", many: false },
    },
    indexes: [{ fields: ["orderId"], unique: true }],
  },
  orderCorrection: {
    fields: {
      id: { type: "String", default: "cuid()" },
      orderId: { type: "String" },
      variant: { type: "String" },
      quantity: { type: "Number" },
      recipientRef: { type: "String" },
      status: {
        type: "String",
        enum: ["PENDING", "APPROVED", "REJECTED"],
        default: "PENDING",
      },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      order: { model: "order", local: "orderId", foreign: "id", many: false },
    },
    indexes: [
      { fields: ["orderId", "createdAt"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  orderReceipt: {
    fields: {
      orderId: { type: "String" },
      reviewedAt: { type: "Date", nullable: true },
      reviewedById: { type: "String", nullable: true },
      reviewNote: { type: "String", nullable: true },
      reviewStatus: {
        type: "String",
        nullable: true,
        enum: ["PENDING", "VERIFIED", "DISMISSED"],
      },
      ticketId: { type: "String", nullable: true },
      result: { type: "String", enum: ["CORRECT", "WRONG", "MISSING"] },
      detail: { type: "String" },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      order: { model: "order", local: "orderId", foreign: "id", many: false },
    },
    indexes: [{ fields: ["orderId"], unique: true }],
  },
  privacyPolicy: {
    fields: {
      id: { type: "String", default: "cuid()" },
      purpose: { type: "String", enum: ["SERVICE", "ANALYTICS", "UPDATES"] },
      version: { type: "Number" },
      title: { type: "String" },
      description: { type: "String" },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      consents: {
        model: "privacyConsent",
        local: "id",
        foreign: "policyId",
        many: true,
        inverse: true,
      },
    },
    indexes: [
      { fields: ["purpose", "version"], unique: true },
      { fields: ["id"], unique: true },
    ],
  },
  privacyConsent: {
    fields: {
      userId: { type: "String" },
      policyId: { type: "String" },
      allowed: { type: "Boolean" },
      updatedAt: { type: "Date", updated: true },
    },
    relations: {
      user: { model: "user", local: "userId", foreign: "id", many: false },
      policy: {
        model: "privacyPolicy",
        local: "policyId",
        foreign: "id",
        many: false,
      },
    },
    indexes: [
      { fields: ["userId", "policyId"], unique: true },
      { fields: ["policyId", "allowed"], unique: false },
    ],
  },
  securityIncident: {
    fields: {
      id: { type: "String", default: "cuid()" },
      reporterId: { type: "String" },
      subject: { type: "String" },
      description: { type: "String" },
      status: {
        type: "String",
        enum: ["REPORTED", "INVESTIGATING", "VERIFIED", "DISMISSED"],
        default: "REPORTED",
      },
      outcome: { type: "String", nullable: true },
      createdAt: { type: "Date", default: "now()" },
      updatedAt: { type: "Date", updated: true },
    },
    relations: {
      reporter: {
        model: "user",
        local: "reporterId",
        foreign: "id",
        many: false,
      },
    },
    indexes: [
      { fields: ["reporterId", "createdAt"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  productContent: {
    fields: {
      id: { type: "String", default: "cuid()" },
      productId: { type: "String" },
      title: { type: "String" },
      description: { type: "String" },
      specifications: { type: "String" },
      image: { type: "Buffer" },
      mime: { type: "String" },
      width: { type: "Number" },
      height: { type: "Number" },
      byteLength: { type: "Number" },
      status: {
        type: "String",
        enum: ["DRAFT", "PUBLISHED", "REJECTED", "ARCHIVED"],
        default: "DRAFT",
      },
      reviewNote: { type: "String", nullable: true },
      localizationPassed: { type: "Boolean", nullable: true },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      product: {
        model: "product",
        local: "productId",
        foreign: "id",
        many: false,
      },
      feedback: {
        model: "visualFeedback",
        local: "id",
        foreign: "contentId",
        many: true,
        inverse: true,
      },
    },
    indexes: [
      { fields: ["productId", "status"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  visualVersion: {
    fields: {
      id: { type: "String", default: "cuid()" },
      name: { type: "String" },
      layout: { type: "String", enum: ["COMPACT", "DETAIL"] },
      active: { type: "Boolean", default: "false" },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      feedback: {
        model: "visualFeedback",
        local: "id",
        foreign: "versionId",
        many: true,
        inverse: true,
      },
    },
    indexes: [{ fields: ["id"], unique: true }],
  },
  visualFeedback: {
    fields: {
      id: { type: "String", default: "cuid()" },
      userId: { type: "String" },
      contentId: { type: "String" },
      versionId: { type: "String" },
      score: { type: "Number" },
      issue: { type: "String", enum: ["NONE", "BLURRY", "UNCLEAR"] },
      note: { type: "String" },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      user: { model: "user", local: "userId", foreign: "id", many: false },
      content: {
        model: "productContent",
        local: "contentId",
        foreign: "id",
        many: false,
      },
      version: {
        model: "visualVersion",
        local: "versionId",
        foreign: "id",
        many: false,
      },
    },
    indexes: [
      { fields: ["userId", "contentId", "versionId"], unique: true },
      { fields: ["id"], unique: true },
    ],
  },
  surveySetting: {
    fields: {
      kind: { type: "String", enum: ["PURCHASE", "SUPPORT", "QUALITY"] },
      active: { type: "Boolean", default: "true" },
    },
    relations: {},
    indexes: [{ fields: ["kind"], unique: true }],
  },
  surveyResponse: {
    fields: {
      id: { type: "String", default: "cuid()" },
      userId: { type: "String" },
      kind: { type: "String", enum: ["PURCHASE", "SUPPORT", "QUALITY"] },
      contextKey: { type: "String" },
      orderId: { type: "String", nullable: true },
      ticketId: { type: "String", nullable: true },
      satisfaction: { type: "Number" },
      effort: { type: "Number", nullable: true },
      answers: { type: "Json", nullable: true },
      questionnaireVersion: { type: "String", nullable: true },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      user: { model: "user", local: "userId", foreign: "id", many: false },
      order: { model: "order", local: "orderId", foreign: "id", many: false },
      ticket: {
        model: "supportTicket",
        local: "ticketId",
        foreign: "id",
        many: false,
      },
    },
    indexes: [
      { fields: ["userId", "kind", "contextKey"], unique: true },
      { fields: ["kind"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  serviceFeedback: {
    fields: {
      id: { type: "String", default: "cuid()" },
      userId: { type: "String" },
      orderId: { type: "String", nullable: true },
      subject: { type: "String" },
      detail: { type: "String" },
      needsReview: { type: "Boolean", default: "false" },
      surveyResponseId: { type: "String", nullable: true },
      category: {
        type: "String",
        enum: ["RES", "REL", "SEC", "TIM", "TA", "OTHER"],
        nullable: true,
      },
      reply: { type: "String", nullable: true },
      taskTitle: { type: "String", nullable: true },
      outcome: { type: "String", nullable: true },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      user: { model: "user", local: "userId", foreign: "id", many: false },
      order: { model: "order", local: "orderId", foreign: "id", many: false },
    },
    indexes: [
      { fields: ["userId", "createdAt"], unique: false },
      { fields: ["orderId"], unique: false },
      { fields: ["id"], unique: true },
    ],
  },
  accessReview: {
    fields: {
      id: { type: "String", default: "cuid()" },
      reviewerId: { type: "String" },
      reference: { type: "String" },
      compliant: { type: "Boolean" },
      note: { type: "String" },
      createdAt: { type: "Date", default: "now()" },
    },
    relations: {
      reviewer: {
        model: "user",
        local: "reviewerId",
        foreign: "id",
        many: false,
      },
    },
    indexes: [
      { fields: ["createdAt"], unique: false },
      { fields: ["id"], unique: true },
      { fields: ["reference"], unique: true },
    ],
  },
  kpiTarget: {
    fields: {
      id: { type: "String" },
      value: { type: "Number" },
      updatedAt: { type: "Date", updated: true },
    },
    relations: {},
    indexes: [{ fields: ["id"], unique: true }],
  },
  shippingOption: {
    fields: {
      method: { type: "String", enum: ["STANDARD", "EXPRESS", "PICKUP"] },
      days: { type: "Number" },
      feeVnd: { type: "Number" },
      active: { type: "Boolean", default: "true" },
      updatedAt: { type: "Date", updated: true },
    },
    relations: {},
    indexes: [{ fields: ["method"], unique: true }],
  },
} as const;
