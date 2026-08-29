import { Injectable } from '@nestjs/common';
import { renderFunctionManager } from './render-manager';
import { RenderedContent } from './types/rendered-content';
import { TemplatePayload } from './types/template-payload';

@Injectable()
export class TemplateService {
  async render(payload: TemplatePayload): Promise<RenderedContent> {
    const render = renderFunctionManager[payload.event];

    const content = await render(payload);

    return { ...content, event: payload.event };
  }
}
