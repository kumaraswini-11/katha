// Templates are importable by any service that sends email (auth-service
// today, notification-service at step 3). Rendering happens in the sending
// service via @react-email/render — this package stays a pure template
// library with no transport knowledge.
export { ResetPasswordEmail } from "../emails/reset-password.js";
export { SignUpAttemptEmail } from "../emails/sign-up-attempt.js";
export { VerifyEmail } from "../emails/verify-email.js";
export { WelcomeEmail } from "../emails/welcome.js";
export { brand } from "./brand.js";
