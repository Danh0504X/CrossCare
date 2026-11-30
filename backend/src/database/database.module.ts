import {
  Injectable,
  Module,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import mongoose, { type Connection } from "mongoose";
import { restoreDemoSnapshot, snapshotName } from "./demo-snapshot";
import { mongoUrl } from "../config/environment";
import { registerModels, RepositorySet } from "./repository";

@Injectable()
export class Database implements OnModuleInit, OnModuleDestroy {
  private readonly connection: Connection = mongoose.createConnection();
  private readonly models = registerModels(this.connection);
  private readonly root = new RepositorySet(this.models);

  readonly user = this.root.repository("user");
  readonly customer = this.root.repository("customer");
  readonly seller = this.root.repository("seller");
  readonly product = this.root.repository("product");
  readonly order = this.root.repository("order");
  readonly shipmentEvent = this.root.repository("shipmentEvent");
  readonly deliveryRequest = this.root.repository("deliveryRequest");
  readonly supportTicket = this.root.repository("supportTicket");
  readonly ticketMessage = this.root.repository("ticketMessage");
  readonly recoveryOption = this.root.repository("recoveryOption");
  readonly serviceNotification = this.root.repository("serviceNotification");
  readonly orderVerification = this.root.repository("orderVerification");
  readonly orderCorrection = this.root.repository("orderCorrection");
  readonly orderReceipt = this.root.repository("orderReceipt");
  readonly privacyPolicy = this.root.repository("privacyPolicy");
  readonly privacyConsent = this.root.repository("privacyConsent");
  readonly securityIncident = this.root.repository("securityIncident");
  readonly productContent = this.root.repository("productContent");
  readonly visualVersion = this.root.repository("visualVersion");
  readonly visualFeedback = this.root.repository("visualFeedback");
  readonly surveySetting = this.root.repository("surveySetting");
  readonly surveyResponse = this.root.repository("surveyResponse");
  readonly serviceFeedback = this.root.repository("serviceFeedback");
  readonly accessReview = this.root.repository("accessReview");
  readonly kpiTarget = this.root.repository("kpiTarget");
  readonly shippingOption = this.root.repository("shippingOption");

  async onModuleInit() {
    await this.connection.openUri(mongoUrl(), {
      serverSelectionTimeoutMS: 7000,
      bufferCommands: false,
      promoteBuffers: true,
    });
    try {
      const hello = await this.connection.db!.admin().command({ hello: 1 });
      if (!hello.setName && hello.msg !== "isdbgrid")
        throw new Error(
          "CrossCare requires a MongoDB replica set (local or Atlas) for transactional workflows",
        );
      await Promise.all(
        Object.values(this.models).map((model) => model.init()),
      );
    } catch (error) {
      await this.connection.close();
      throw error;
    }
  }

  demoSnapshot() {
    const snapshot = process.env.DEMO_SNAPSHOT_DB;
    return snapshot &&
      snapshotName.test(snapshot) &&
      /^crosscare_demo(?:_run_[0-9a-f]{16})?$/.test(this.connection.name)
      ? snapshot
      : null;
  }

  restoreDemo(snapshot: string) {
    return restoreDemoSnapshot(this.connection.getClient(), snapshot);
  }

  async ping() {
    await this.connection.db!.command({ ping: 1 });
  }

  async onModuleDestroy() {
    await this.connection.close();
  }

  transaction<T>(
    work: (repositories: ReturnType<Database["scoped"]>) => Promise<T>,
  ) {
    return this.connection.transaction((session) =>
      work(this.scoped(new RepositorySet(this.models, session))),
    );
  }

  private scoped(store: RepositorySet) {
    return {
      user: store.repository("user"),
      customer: store.repository("customer"),
      seller: store.repository("seller"),
      product: store.repository("product"),
      order: store.repository("order"),
      shipmentEvent: store.repository("shipmentEvent"),
      deliveryRequest: store.repository("deliveryRequest"),
      supportTicket: store.repository("supportTicket"),
      ticketMessage: store.repository("ticketMessage"),
      recoveryOption: store.repository("recoveryOption"),
      serviceNotification: store.repository("serviceNotification"),
      orderVerification: store.repository("orderVerification"),
      orderCorrection: store.repository("orderCorrection"),
      orderReceipt: store.repository("orderReceipt"),
      privacyPolicy: store.repository("privacyPolicy"),
      privacyConsent: store.repository("privacyConsent"),
      securityIncident: store.repository("securityIncident"),
      productContent: store.repository("productContent"),
      visualVersion: store.repository("visualVersion"),
      visualFeedback: store.repository("visualFeedback"),
      surveySetting: store.repository("surveySetting"),
      surveyResponse: store.repository("surveyResponse"),
      serviceFeedback: store.repository("serviceFeedback"),
      accessReview: store.repository("accessReview"),
      kpiTarget: store.repository("kpiTarget"),
      shippingOption: store.repository("shippingOption"),
    };
  }
}

export type TransactionStore = Parameters<
  Parameters<Database["transaction"]>[0]
>[0];

@Module({ providers: [Database], exports: [Database] })
export class DatabaseModule {}
