import { AppConfig } from '@/config/config.service';

export const SlackAlertChannel = {
  General: AppConfig.SLACK_ALERT_CHANNEL_GENERAL,
  Security: AppConfig.SLACK_ALERT_CHANNEL_SECURITY,
  FinanceOps: AppConfig.SLACK_ALERT_CHANNEL_FINANCE_OPS,
  Engineering: AppConfig.SLACK_ALERT_CHANNEL_ENGINEERING,
} as const;
