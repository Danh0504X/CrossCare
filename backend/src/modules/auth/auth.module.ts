import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Get,
  HttpCode,
  Injectable,
  Module,
  Post,
  Req,
  SetMetadata,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { ApiBearerAuth, ApiProperty, ApiTags } from "@nestjs/swagger";
import { IsEmail, IsString, Length, MaxLength } from "class-validator";
import { Role } from "../../../generated/prisma/client";
import type { AuthenticatedRequest } from "../../common/request-user";
import { jwtSecret } from "../../config/environment";
import { UsersModule, UsersService } from "../users/users.module";
import { verifyPassword } from "./password";

class LoginDto {
  @ApiProperty()
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ format: "password" })
  @IsString()
  @Length(1, 128)
  password!: string;
}

@Injectable()
class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.users.findForLogin(dto.email.trim().toLowerCase());
    const fallback = "0".repeat(32) + ":" + "0".repeat(128);
    const valid = await verifyPassword(
      dto.password,
      user?.passwordHash ?? fallback,
    );
    if (!user || !valid)
      throw new UnauthorizedException("Thông tin đăng nhập không hợp lệ");
    return { accessToken: await this.jwt.signAsync({ sub: user.id }) };
  }
}

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = /^Bearer (\S+)$/i.exec(
      request.headers.authorization ?? "",
    )?.[1];
    if (!token) throw new UnauthorizedException();
    let subject: unknown;
    try {
      subject = (
        await this.jwt.verifyAsync<{ sub: unknown }>(token, {
          algorithms: ["HS256"],
        })
      ).sub;
    } catch {
      throw new UnauthorizedException();
    }
    if (typeof subject !== "string") throw new UnauthorizedException();
    const user = await this.users.findCurrent(subject);
    if (!user) throw new UnauthorizedException();
    request.user = user;
    return true;
  }
}

export const Roles = (...roles: Role[]) => SetMetadata("roles", roles);

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<Role[]>("roles", [
      context.getHandler(),
      context.getClass(),
    ]);
    const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
    return Boolean(user && (!roles || roles.includes(user.role)));
  }
}

@ApiTags("auth")
@Controller("auth")
class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Get("me")
  me(@Req() request: AuthenticatedRequest) {
    return request.user;
  }
}

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: jwtSecret(),
        signOptions: { algorithm: "HS256", expiresIn: "1h" },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtGuard, RoleGuard],
  exports: [JwtModule, UsersModule, JwtGuard, RoleGuard],
})
export class AuthModule {}
