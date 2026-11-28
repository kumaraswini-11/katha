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

// Password reset — same shell as verification; copy follows the
// enumeration-safe uniform-response principle.
export function ResetPasswordEmail({ name, url }: { name: string; url: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Reset your Katha password</Preview>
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
            Reset your password
          </Heading>
          <Text style={{ fontSize: "14px", lineHeight: "24px", color: brand.foreground }}>
            Hi {name}, we received a request to reset the password for your Katha account.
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
            Reset password
          </Button>
          <Hr style={{ borderColor: "#d7e3ee", margin: "24px 0" }} />
          <Text style={{ fontSize: "12px", lineHeight: "18px", color: brand.muted }}>
            If you did not request a reset, you can ignore this email — your password stays
            unchanged. The link expires shortly and can only be used once.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default ResetPasswordEmail;
