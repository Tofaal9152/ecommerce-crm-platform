import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from 'argon2';
import { CreateGoogleUserDto } from 'src/user/dto/create-google.dto';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { UserService } from 'src/user/user.service';
import { sanitizeUser } from 'src/utils/sanitize-user.util';
import refreshConfig from './config/refresh.config';
import { SigninDto } from './dto/signin.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { AuthJwtPayload } from './types/auth-jwtPayload';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    @Inject(refreshConfig.KEY)
    private readonly refreshTokenConfig: ConfigType<typeof refreshConfig>,
  ) {}

  async signup(dto: CreateUserDto) {
    const user = await this.userService.findByEmail(dto.email);

    if (user) {
      throw new ConflictException('User already exists');
    }

    const newUser = await this.userService.create(dto);

    return {
      message: 'User created successfully',
      user: sanitizeUser(newUser),
    };
  }

  async signinWithCredentials(dto: SigninDto) {
    const user = await this.validateUser(dto.email, dto.password);
    return this.signin(user.id);
  }

  async signin(userId: string) {
    const { accessToken, refreshToken } = await this.generateTokens(userId);
    const hashedRefreshToken = await hash(refreshToken);
    const user = await this.userService.updateRefreshToken(
      userId,
      hashedRefreshToken,
    );

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async validateUser(email: string, password: string) {
    const user = await this.userService.findByEmail(email);

    if (!user?.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await verify(user.password, password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  async validateJwtUser(userId: string) {
    const user = await this.userService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
      role: user.role,
    };
  }

  async refreshToken(userId: string) {
    const { accessToken, refreshToken } = await this.generateTokens(userId);
    const hashedRefreshToken = await hash(refreshToken);
    const user = await this.userService.updateRefreshToken(
      userId,
      hashedRefreshToken,
    );

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const user = await this.userService.findById(userId);

    if (!user?.hashedRefreshToken) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isRefreshTokenValid = await verify(
      user.hashedRefreshToken,
      refreshToken,
    );

    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
    };
  }

  async generateTokens(userId: string) {
    const payload: AuthJwtPayload = { sub: userId };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, this.refreshTokenConfig),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async validateGoogleUser(googleUser: CreateGoogleUserDto) {
    const user = await this.userService.findByEmail(googleUser.email);

    if (user) {
      return user;
    }

    return this.userService.createGoogleLogin(googleUser);
  }

  async signOut(userId: string) {
    const user = await this.userService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.userService.updateRefreshToken(userId, null);

    return {
      message: 'User signed out successfully',
    };
  }

  async updatePassword(dto: UpdatePasswordDto, userId: string) {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new ConflictException(
        'New password and confirm password do not match',
      );
    }

    if (dto.newPassword === dto.oldPassword) {
      throw new ConflictException(
        'New password cannot be the same as old password',
      );
    }

    const user = await this.userService.findById(userId);

    if (!user?.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isOldPasswordValid = await verify(user.password, dto.oldPassword);

    if (!isOldPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.userService.updatePassword(userId, dto.newPassword);
    await this.userService.updateRefreshToken(userId, null);

    return {
      message: 'Password updated successfully. Please sign in again.',
    };
  }
}