import { AlertType } from '../dto/alert-type';
import { SlackAlertChannel } from '../dto/slack-alert-channel';

export function getSlackChannelByType(alertType: AlertType): string {
  switch (alertType) {
    case AlertType.BATCH_JOB_FAILURE:
    case AlertType.PAYMENT_GATEWAY_ERROR:
    case AlertType.PAYMENT_GATEWAY_TIMEOUT:
      return SlackAlertChannel.Engineering;

    case AlertType.PASSWORD_RESET_ATTEMPT:
    case AlertType.KYC_VERIFICATION_PENDING:
    case AlertType.UNAUTHORIZED_ACCESS_ATTEMPT:
      return SlackAlertChannel.Security;

    case AlertType.WALLET_HEALTH:
    case AlertType.TRANSACTION_FAILED:
      return SlackAlertChannel.FinanceOps;

    default:
      return SlackAlertChannel.General;
  }
}
