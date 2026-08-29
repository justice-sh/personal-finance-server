export const EmailUtil = {
  formatOtpWindow(otpExpiresInSeconds: number): string {
    if (otpExpiresInSeconds % 60 === 0) {
      const minutes = otpExpiresInSeconds / 60;
      return `${minutes} minute${minutes === 1 ? '' : 's'}`;
    }

    return `${otpExpiresInSeconds} second${otpExpiresInSeconds === 1 ? '' : 's'}`;
  },
};
