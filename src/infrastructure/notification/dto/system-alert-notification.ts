import { AlertType } from './alert-type';
import { SeverityLevel } from './severity-level';
import { MetadataValue } from '@/types/utils';

export interface SystemAlertNotification {
  type: AlertType;
  severity: SeverityLevel;
  message: string;
  metadata?: Record<string, MetadataValue>;
}
