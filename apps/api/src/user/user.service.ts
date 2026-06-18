import { Injectable } from '@nestjs/common';
import { hash } from 'argon2';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateGoogleUserDto } from './dto/create-google.dto';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const { password, ...user } = dto;
    const hashedPassword = await hash(password);

    return this.prisma.user.create({
      data: {
        ...user,
        password: hashedPassword,
      },
    });
  }

   createGoogleLogin(dto: CreateGoogleUserDto) {
    return this.prisma.user.create({
      data: {
        ...dto,
      },
    });
  }

   findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

   findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

   updateRefreshToken(userId: string, refreshToken: string | null) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { hashedRefreshToken: refreshToken },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updatePassword(userId: string, newPassword: string) {
    const hashedPassword = await hash(newPassword);

    return this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }
}