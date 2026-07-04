import { Injectable } from '@nestjs/common';
import { TemplateReader } from './reader.service';
import { renderFunctionManager } from './render-manager';
import { RenderedContent } from './types/rendered-content';
import { TemplatePayload } from './types/template-payload';

@Injectable()
export class TemplateService {
  constructor(private readonly templateReader: TemplateReader) {}

  async render(payload: TemplatePayload): Promise<RenderedContent> {
    const render = renderFunctionManager[payload.event];

    const content = await render(payload, this.templateReader);

    return { ...content, event: payload.event };
  }
}
