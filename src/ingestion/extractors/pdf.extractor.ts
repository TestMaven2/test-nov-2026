import { Injectable } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';

@Injectable()
export class PdfExtractor {
  async extract(content: Buffer): Promise<string> {
    const parser = new PDFParse({ data: content });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  }
}
