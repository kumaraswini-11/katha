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

// Verification email — table-compatible react-email primitives with inlined
// styles (email-client reality: no cascade, no external CSS).
export function VerifyEmail({ name, url }: { name: string; url: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Verify your email to finish setting up Katha</Preview>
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
            Verify your email
          </Heading>
          <Text style={{ fontSize: "14px", lineHeight: "24px", color: brand.foreground }}>
            Hi {name}, confirm this email address to finish setting up your Katha workspace.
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
            Verify email
          </Button>
          <Hr style={{ borderColor: "#d7e3ee", margin: "24px 0" }} />
          <Text style={{ fontSize: "12px", lineHeight: "18px", color: brand.muted }}>
            If you did not create a Katha account, you can ignore this email. The link expires
            shortly and can only be used once.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default VerifyEmail;
