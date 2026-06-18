import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  Req,
  Request,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { AuthService } from './auth.service';
import { Public } from './decorators';
import { SigninDto } from './dto/signin.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { GoogleAuthGuard, RefreshAuthGuard } from './guards';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('signup')
  signup(@Body() createUserDto: CreateUserDto) {
    return this.authService.signup(createUserDto);
  }

  @Public()
  @HttpCode(200)
  @Post('signin')
  signin(@Body() signinDto: SigninDto) {
    return this.authService.signinWithCredentials(signinDto);
  }

  @Public()
  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  refresh(@Request() req: { user: { id: string } }) {
    return this.authService.refreshToken(req.user.id);
  }

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google/login')
  googleLogin() {}

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('callback/google')
  async googleCallback(
    @Request() req: { user: { id: string } },
    @Res() response: Response,
  ) {
    const result = await this.authService.signin(req.user.id);
    const frontendUrl =
      process.env.FRONTEND_URL ?? process.env.CLIENT_URL ?? 'http://localhost:3000';
    const redirectUrl = new URL('/api/auth/google/callback', frontendUrl);

    redirectUrl.search = new URLSearchParams({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    }).toString();

    response.redirect(redirectUrl.toString());
  }

  @Post('signout')
  signOut(@Req() req: { user: { id: string } }) {
    return this.authService.signOut(req.user.id);
  }

  @Patch('change-password')
  updatePassword(
    @Req() req: { user: { id: string } },
    @Body() dto: UpdatePasswordDto,
  ) {
    return this.authService.updatePassword(dto, req.user.id);
  }
}