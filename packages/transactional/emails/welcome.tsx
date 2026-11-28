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

// Welcome email — sent exactly once per user: after credential email
// verification completes, or immediately at sign-up for OAuth users
// (provider-verified emails need no verification round-trip).
export function WelcomeEmail({ name, url }: { name: string; url: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Welcome to Katha — your workspace is ready</Preview>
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
            Welcome to Katha, {name}
          </Heading>
          <Text style={{ fontSize: "14px", lineHeight: "24px", color: brand.foreground }}>
            Your account is active. Katha keeps your team's conversations organized in one workspace
            — channels, threads, and direct messages, all in real time.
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
            Open Katha
          </Button>
          <Hr style={{ borderColor: "#d7e3ee", margin: "24px 0" }} />
          <Text style={{ fontSize: "12px", lineHeight: "18px", color: brand.muted }}>
            You're receiving this because you just created a Katha account. If it wasn't you,
            someone may have entered your email by mistake — you can ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default WelcomeEmail;
