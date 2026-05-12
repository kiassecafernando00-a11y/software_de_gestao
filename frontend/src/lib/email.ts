
import nodemailer from 'nodemailer';
import { prisma } from './prisma';

export const getTransporter = async () => {
  // 1. Try to get from DB
  const config = await prisma.systemConfig.findFirst();

  if (config?.smtpHost && config?.smtpUser && config?.smtpPass) {
    return {
      transporter: nodemailer.createTransport({
        host: config.smtpHost,
        port: config.smtpPort || 587,
        secure: config.smtpSecure,
        auth: {
          user: config.smtpUser,
          pass: config.smtpPass,
        },
      }),
      from: config.smtpFrom || config.smtpUser || '"Kiasoft" <noreply@kiasoft.local>'
    };
  }

  // 2. Fallback to Env Vars
  if (process.env.SMTP_USER) {
    return {
      transporter: nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      }),
      from: process.env.SMTP_FROM || '"Kiasoft" <noreply@kiasoft.local>'
    };
  }

  return null;
}

export const sendPasswordResetEmail = async (email: string, resetLink: string) => {
  const result = await getTransporter();

  // If no SMTP config, log to console for dev
  if (!result) {
    console.log('================================================');
    console.log('SMTP Config Not Found (Check Admin Settings or .env).');
    console.log(`Sending Email To: ${email}`);
    console.log(`Reset Link: ${resetLink}`);
    console.log('================================================');
    return;
  }

  const { transporter, from } = result;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #0f172a; text-align: center;">Recuperação de Senha</h2>
      <p style="color: #475569;">Olá,</p>
      <p style="color: #475569;">Recebemos um pedido para repor a password da sua conta <strong>Kiasoft</strong>.</p>
      <p style="color: #475569;">Clique no botão abaixo para definir uma nova password:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Redefinir Minha Senha
        </a>
      </div>

      <p style="color: #64748b; font-size: 14px;">Se o botão não funcionar, copie e cole este link no seu navegador:</p>
      <p style="color: #64748b; font-size: 12px; word-break: break-all;">${resetLink}</p>
      
      <p style="color: #94a3b8; font-size: 14px; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
        Se não solicitou esta alteração, ignore este email. A sua password permanecerá segura.
        <br>Este link expira em 1 hora.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: from,
    to: email,
    subject: 'Recuperação de Senha - Kiasoft',
    html,
  });
};
