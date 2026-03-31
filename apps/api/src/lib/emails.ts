import { resend } from './resend';
import { env } from '@/config/env';

interface MailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

async function sendMail(opts: MailOptions): Promise<void> {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM) throw new Error('Email service not configured');

  await resend.emails.send({
    from: env.RESEND_FROM,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  });
}

function baseLayout(title: string, body: string): string {
  return `
    <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { margin:0; padding:0; background:#f8fafc; font-family: Arial, sans-serif; color:#1e293b; }
    .wrapper { max-width:560px; margin:40px auto; background:#fff; border-radius:8px;
               box-shadow:0 1px 3px rgba(0,0,0,.08); overflow:hidden; }
    .header  { background:#1a56db; padding:28px 32px; }
    .header h1 { margin:0; color:#fff; font-size:22px; letter-spacing:-.3px; }
    .body    { padding:32px; }
    .body p  { margin:0 0 16px; line-height:1.6; }
    .btn     { display:inline-block; padding:12px 24px; background:#1a56db; color:#fff !important;
               text-decoration:none; border-radius:6px; font-weight:bold; font-size:15px; }
    .footer  { padding:20px 32px; background:#f1f5f9; font-size:12px; color:#64748b; }
    .footer a { color:#1a56db; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header"><h1>ResumeAI</h1></div>
    <div class="body">${body}</div>
    <div class="footer">
      <p>You received this email because an account action was requested on
         <a href="${env.APP_URL}">ResumeAI</a>.
         If you did not request this, you can safely ignore this email.</p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendVerificationEmail(to: string, token: string): Promise<void> {
  const url = `${env.APP_URL}/auth/verify-email?token=${token}`;
  const html = baseLayout(
    'Verify your email',
    `<p>Welcome to <strong>ResumeAI</strong>! Please verify your email address to get started.</p>
     <p><a class="btn" href="${url}">Verify Email Address</a></p>
     <p style="font-size:13px;color:#64748b">This link expires in <strong>24 hours</strong>.
        If the button doesn't work, copy this URL: <br/><code>${url}</code></p>`,
  );

  await sendMail({
    to,
    subject: 'Verify your ResumeX account',
    html,
  });
}

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  const url = `${env.APP_URL}/auth/reset-password?token=${token}`;
  const html = baseLayout(
    'Reset your password',
    `<p>We received a request to reset your password. Click the button below to proceed.</p>
     <p><a class="btn" href="${url}">Reset Password</a></p>
     <p style="font-size:13px;color:#64748b">This link expires in <strong>1 hour</strong>.
        If you didn't request this, you can safely ignore this email.</p>`,
  );

  await sendMail({
    to,
    subject: 'Reset your ResumeX password',
    html,
  });
}

export async function sendWelcomeEmail(to: string, firstName: string): Promise<void> {
  const html = baseLayout(
    'Welcome to ResumeAI',
    `<p>Hi <strong>${firstName}</strong> 👋</p>
     <p>Your email is verified and your ResumeAI account is ready. Start building your first resume now.</p>
     <p><a class="btn" href="${env.APP_URL}/dashboard">Go to Dashboard</a></p>`,
  );

  await sendMail({
    to,
    subject: 'Welcome to ResumeAI!',
    html,
  });
}
