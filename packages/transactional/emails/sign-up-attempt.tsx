import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

import { brand } from "../src/brand.js";

// Sent to the EXISTING owner when someone signs up with their email. This is
// the visible half of the enumeration defense: the signer-upper sees a fake
// success (indistinguishable), and the real owner gets the truth — plus a
// recovery path if they simply forgot they had an account.
export function SignUpAttemptEmail({ name, url }: { name: string; url: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Someone tried to sign up with your email</Preview>
      <Body style={{ backgroundColor: brand.background, fontFamily: brand.fontFamily }}>
        <Container
          style={{
            backgroundColor: "#ffffff",
            borderRadius: brand.radius,
            margin: "40px auto",
            padding: "32px",
            maxWidth: "480px",
          }}
        >
          <Heading as="h1" style={{ fontSize: "20px", color: brand.foreground }}>
            You already have a Katha account
          </Heading>
          <Text style={{ fontSize: "14px", lineHeight: "24px", color: brand.foreground }}>
            Hi {name}, someone just tried to create a new Katha account with this email address. If
            it was you, sign in instead — or reset your password if you've forgotten it.
          </Text>
          <Button
            href={url}
            style={{
              backgroundColor: brand.primary,
              borderRadius: brand.radius,
              color: "#ffffff",
              display: "inline-block",
              fontSize: "14px",
              fontWeight: 600,
              padding: "12px 24px",
              textDecoration: "none",
            }}
          >
            Sign in to Katha
          </Button>
          <Hr style={{ borderColor: "#d7e3ee", margin: "24px 0" }} />
          <Text style={{ fontSize: "12px", lineHeight: "18px", color: brand.muted }}>
            If this wasn't you, no account was created and nothing changed — you can safely ignore
            this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default SignUpAttemptEmail;
