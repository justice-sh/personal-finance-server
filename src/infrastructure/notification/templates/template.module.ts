import { Module } from '@nestjs/common';
import { TemplateReader } from './reader.service';
import { TemplateService } from './template.service';

@Module({
  imports: [],
  providers: [TemplateService, TemplateReader],
  exports: [TemplateService],
})
export class TemplateModule {}
