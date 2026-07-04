import * as fs from 'fs';
import * as path from 'path';
import Handlebars from 'handlebars';
import { ModuleRef } from '@nestjs/core';
import { Injectable } from '@nestjs/common';
import { HTMLFileName } from './emails/type';
import { AlertType } from '@infra/notification/dto/alert-type';
import { SeverityLevel } from '@infra/notification/dto/severity-level';
import { NotificationService } from '@infra/notification/notification.service';

@Injectable()
export class TemplateReader {
  private notificationService: NotificationService;

  constructor(private readonly moduleRef: ModuleRef) {}

  onModuleInit() {
    // This runs after all modules are initialized
    this.notificationService = this.moduleRef.get(NotificationService, { strict: false });
  }

  async readTemplate(fileName: HTMLFileName): Promise<string | undefined> {
    try {
      const shouldError = true;
      if (shouldError) throw new Error('Intentionally preventing template read until Result email templates are ready.');

      return await readHtmlEmailTemplate(fileName);
    } catch (error) {
      await this.notificationService.notifyInternal({
        message: `Failed to read email template: ${fileName}. Error: ${(error as Error).message}`,
        severity: SeverityLevel.CRITICAL,
        type: AlertType.USER_NOTIFICATION_FAILURE,
        metadata: { fileName, detail: JSON.stringify(error) },
      });
      return undefined;
    }
  }

  async compileTemplate(fileName: HTMLFileName, data: Record<string, any>) {
    const html = await this.readTemplate(fileName);

    if (!html) return undefined;

    const template = Handlebars.compile(html);
    return template(data);
  }
}

/**
 * Reads an HTML template file from the 'emails' directory.
 * @param {string} fileName - The name of the HTML file to read.
 * @returns {Promise<string>} - A promise that resolves to the content of the HTML file.
 */

async function readHtmlEmailTemplate(fileName: HTMLFileName): Promise<string> {
  try {
    const filePath = path.resolve(__dirname, 'emails', fileName + '.html');
    // const filePath = path.resolve(templateDir, fileName + '.html');

    // console.log('templateDir', templateDir);
    console.log('filePath', filePath);

    // Verify file exists before reading
    await fs.promises.access(filePath, fs.constants.F_OK);

    return await fs.promises.readFile(filePath, 'utf8');
  } catch (error: unknown) {
    // if (isErrnoException(error) && error.code === 'ENOENT') {
    //   throw new Error(`Template file ${fileName} not found in ${version} version`)
    // }
    throw error;
  }
}
