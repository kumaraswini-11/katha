import { createTransport, type Transporter } from "nodemailer";

import type { Config } from "../config.js";

// The seam: verification/reset emails flow through this interface. Today it
// is SMTP-to-Mailpit; Resend at project completion is a new implementation
// behind the same interface, not a refactor (owner decision, spec 002).
export interface EmailSender {
  send(options: { to: string; subject: string; html: string }): Promise<void>;
}

export function createSmtpSender(config: Config): EmailSender {
  const transporter: Transporter = createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: false,
  });
  return {
    async send({ to, subject, html }) {
      await transporter.sendMail({ from: config.EMAIL_FROM, to, subject, html });
    },
  };
}
