import { Injectable } from '@nestjs/common';
import { PageTextResult, PDFParse } from 'pdf-parse';

@Injectable()
export class PdfExtractor {
  async extract(content: Buffer): Promise<PageTextResult[]> {
    const parser = new PDFParse({ data: content });
    const result = await parser.getText();
    await parser.destroy();
    return result.pages;
  }
}
