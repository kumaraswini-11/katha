import { FormFeedback } from "./form-feedback";

// Static honest state for now — resend/cooldown wiring arrives with the auth
// backend, when there is something real to resend.
export function VerifyEmailCard() {
  return (
    <FormFeedback variant="info" title="Check your inbox">
      Email verification activates with the auth backend, which is being built right now. When it
      ships, this screen confirms your work email and resends links with a cooldown.
    </FormFeedback>
  );
}
