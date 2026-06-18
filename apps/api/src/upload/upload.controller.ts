import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadApiResponse } from 'cloudinary';
import { memoryStorage } from 'multer';
import { Public } from 'src/auth/decorators';
import cloudinary from 'src/cloudinary/cloudinary.provider';
import { Readable } from 'stream';

@Controller('upload')
export class UploadController {
  @Public()
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File not provided');
    }

    const result = await this.uploadToCloudinary(file);

    return {
      url: result.secure_url,
    };
  }

  private uploadToCloudinary(file: Express.Multer.File) {
    return new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'telemedicine' },
        (error, result) => {
          if (error) {
            const uploadError = new Error('Cloudinary upload failed');
            uploadError.cause = error;
            reject(uploadError);
            return;
          }

          if (!result) {
            reject(new Error('Cloudinary upload failed'));
            return;
          }

          resolve(result);
        },
      );

      Readable.from(file.buffer).pipe(stream);
    });
  }
}