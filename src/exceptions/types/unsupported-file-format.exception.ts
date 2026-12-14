import { HttpException, HttpStatus } from '@nestjs/common';

export class UnsupportedFileFormatException extends HttpException {
  constructor(fileFormat: string) {
    super(`${fileFormat} format is not supported`, HttpStatus.BAD_REQUEST);
  }
}
