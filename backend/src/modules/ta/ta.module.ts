import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Header,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Req,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiConsumes, ApiTags } from "@nestjs/swagger";
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { Role, VisualIssue, VisualLayout } from "../../database/models";
import type {
  AuthenticatedRequest,
  CurrentUser,
} from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { imageLimit, inspectImage, meetsResolution } from "./image";

// ADMIN-01: Admin oversees business data read-only; Manager approves and operates.
const managers = [Role.ADMIN, Role.MANAGER] as const;

class ContentDto {
  @IsString() @Matches(/\S/) @MaxLength(80) productId!: string;
  @IsString() @Matches(/\S/) @MaxLength(120) title!: string;
  @IsString() @Matches(/\S/) @MaxLength(2000) description!: string;
  @IsString() @Matches(/\S/) @MaxLength(2500) specifications!: string;
}

class ReviewDto {
  @IsIn(["PUBLISHED", "REJECTED"]) decision!: "PUBLISHED" | "REJECTED";
  @IsString() @Matches(/\S/) @MaxLength(500) note!: string;
  @IsOptional() @IsBoolean() localizationPassed?: boolean;
}

class VersionDto {
  @IsString() @Matches(/\S/) @MaxLength(80) name!: string;
  @IsEnum(VisualLayout) layout!: VisualLayout;
}

class FeedbackDto {
  @IsString() @Matches(/\S/) @MaxLength(80) versionId!: string;
  @IsEnum(VisualIssue) issue!: VisualIssue;
  @IsInt() @Min(1) @Max(5) score!: number;
  @IsString() @MaxLength(1000) note!: string;
}

const contentFields = {
  id: true,
  title: true,
  description: true,
  specifications: true,
  status: true,
  width: true,
  height: true,
  mime: true,
  byteLength: true,
  createdAt: true,
  product: { select: { id: true, sku: true, name: true } },
} satisfies Record<string, unknown>;

@Injectable()
class TaService {
  constructor(private readonly db: Database) {}

  async catalog(user: CurrentUser) {
    const customer = user.role === Role.CUSTOMER;
    const [contents, versions, products] = await Promise.all([
      this.db.productContent.findMany({
        where: customer ? { status: "PUBLISHED" } : {},
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        select: {
          ...contentFields,
          ...(!customer ? { reviewNote: true } : {}),
        },
      }),
      this.db.visualVersion.findMany({
        where: customer ? { active: true } : {},
        orderBy: [{ active: "desc" }, { createdAt: "desc" }, { id: "asc" }],
      }),
      customer
        ? []
        : this.db.product.findMany({
            orderBy: { sku: "asc" },
            select: { id: true, sku: true, name: true },
          }),
    ]);
    const feedback = await this.db.visualFeedback.findMany({
      where: customer ? { userId: user.id } : {},
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        contentId: true,
        versionId: true,
        issue: true,
        score: true,
        note: true,
      },
    });
    const stats = customer
      ? []
      : versions.map((version) => {
          const rows = feedback.filter((item) => item.versionId === version.id);
          return {
            id: version.id,
            count: rows.length,
            mean: rows.length
              ? rows.reduce((sum, row) => sum + row.score, 0) / rows.length
              : null,
            blurry: rows.filter((row) => row.issue === "BLURRY").length,
            unclear: rows.filter((row) => row.issue === "UNCLEAR").length,
          };
        });
    return {
      products,
      versions,
      contents: contents.map((row) => ({
        ...row,
        meetsResolution: meetsResolution(row.width, row.height),
      })),
      feedback,
      stats,
    };
  }

  async upload(dto: ContentDto, file?: { buffer: Buffer }) {
    const image = file?.buffer;
    if (!image) throw new BadRequestException("Hãy chọn ảnh sản phẩm");
    const metadata = inspectImage(image);
    if (
      !(await this.db.product.findUnique({
        where: { id: dto.productId },
        select: { id: true },
      }))
    ) {
      throw new NotFoundException("Không tìm thấy sản phẩm");
    }
    return this.db.productContent.create({
      data: {
        productId: dto.productId,
        title: dto.title.trim(),
        description: dto.description.trim(),
        specifications: dto.specifications.trim(),
        image: Uint8Array.from(image),
        ...metadata,
      },
      select: { id: true, status: true },
    });
  }

  async image(user: CurrentUser, id: string) {
    const result = await this.db.productContent.findFirst({
      where: {
        id,
        ...(user.role === Role.CUSTOMER ? { status: "PUBLISHED" } : {}),
      },
      select: { image: true, mime: true },
    });
    if (!result) throw new NotFoundException("Không tìm thấy hình ảnh");
    return new StreamableFile(result.image, {
      type: result.mime,
      disposition: "inline",
    });
  }

  async review(id: string, dto: ReviewDto) {
    await this.db.transaction(async (tx) => {
      const draft = await tx.productContent.findFirst({
        where: { id, status: "DRAFT" },
        select: { productId: true, width: true, height: true },
      });
      if (!draft)
        throw new NotFoundException("Nội dung chờ duyệt không khả dụng");
      await tx.product.serializeWrite({ id: draft.productId });
      const localizationPassed =
        dto.localizationPassed ?? (dto.decision === "PUBLISHED" ? true : null);
      if (dto.decision === "PUBLISHED" && !localizationPassed)
        throw new ConflictException("Nội dung tiếng Việt chưa đạt kiểm duyệt");
      if (
        dto.decision === "PUBLISHED" &&
        !meetsResolution(draft.width, draft.height)
      )
        throw new ConflictException("Ảnh chưa đạt độ phân giải tối thiểu");
      const reviewed = await tx.productContent.updateMany({
        where: { id, status: "DRAFT" },
        data: {
          status: dto.decision,
          reviewNote: dto.note.trim(),
          localizationPassed,
        },
      });
      if (!reviewed.count)
        throw new ConflictException("Nội dung đã được xử lý");
      if (dto.decision === "PUBLISHED")
        await tx.productContent.updateMany({
          where: {
            id: { not: id },
            productId: draft.productId,
            status: "PUBLISHED",
          },
          data: { status: "ARCHIVED" },
        });
    });
  }

  createVersion(dto: VersionDto) {
    return this.db.visualVersion.create({
      data: { name: dto.name.trim(), layout: dto.layout },
      select: { id: true },
    });
  }

  async activate(id: string) {
    await this.db.transaction(async (tx) => {
      const version = await tx.visualVersion.updateMany({
        where: { id },
        data: { active: true },
      });
      if (!version.count)
        throw new NotFoundException("Không tìm thấy phiên bản");
      await tx.visualVersion.updateMany({
        where: { id: { not: id }, active: true },
        data: { active: false },
      });
    });
  }

  async feedback(user: CurrentUser, id: string, dto: FeedbackDto) {
    await this.db.transaction(async (tx) => {
      const [content, version] = await Promise.all([
        tx.productContent.findFirst({
          where: { id, status: "PUBLISHED" },
          select: { id: true },
        }),
        tx.visualVersion.findFirst({
          where: { id: dto.versionId, active: true },
          select: { id: true },
        }),
      ]);
      if (!content || !version)
        throw new NotFoundException(
          "Nội dung hoặc phiên bản không còn khả dụng",
        );
      const key = { userId: user.id, contentId: id, versionId: dto.versionId };
      const values = {
        score: dto.score,
        issue: dto.issue,
        note: dto.note.trim(),
      };
      await tx.visualFeedback.upsert({
        where: { userId_contentId_versionId: key },
        create: { ...key, ...values },
        update: values,
      });
    });
  }
}

@ApiTags("ta")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(...managers, Role.CUSTOMER)
@Controller("ta")
class TaController {
  constructor(private readonly ta: TaService) {}

  @Get("catalog")
  catalog(@Req() req: AuthenticatedRequest) {
    return this.ta.catalog(req.user);
  }

  @Get("contents/:id/image")
  @Header("Cache-Control", "private, no-store")
  @Header("X-Content-Type-Options", "nosniff")
  image(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.ta.image(req.user, id);
  }

  @Roles(Role.MANAGER)
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("image", {
      limits: { fileSize: imageLimit, files: 1, fields: 4, fieldSize: 12000 },
    }),
  )
  @Post("contents")
  upload(@Body() dto: ContentDto, @UploadedFile() file?: { buffer: Buffer }) {
    return this.ta.upload(dto, file);
  }

  @Roles(Role.MANAGER)
  @Post("contents/:id/review")
  review(@Param("id") id: string, @Body() dto: ReviewDto) {
    return this.ta.review(id, dto);
  }

  @Roles(Role.ADMIN)
  @Post("versions")
  createVersion(@Body() dto: VersionDto) {
    return this.ta.createVersion(dto);
  }

  @Roles(Role.ADMIN)
  @Post("versions/:id/activate")
  activate(@Param("id") id: string) {
    return this.ta.activate(id);
  }

  @Roles(Role.CUSTOMER)
  @Post("contents/:id/feedback")
  feedback(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: FeedbackDto,
  ) {
    return this.ta.feedback(req.user, id, dto);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [TaService],
  controllers: [TaController],
})
export class TAModule {}
