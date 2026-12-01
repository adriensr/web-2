import nodemailer from "nodemailer";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export class MailService {
  // Envia o e-mail com o link para recuperar a senha (Aula 20)
  static async sendRecoverPassword(name: string, email: string, link: string): Promise<void> {
    const text =
      `Olá ${name},\n\n` +
      `Recebemos uma solicitação para recuperar a sua senha.\n` +
      `Acesse o link abaixo para cadastrar uma nova senha:\n${link}\n\n` +
      `Se você não fez essa solicitação, ignore este e-mail.`;

    const html =
      `<p>Olá ${escapeHtml(name)},</p>` +
      `<p>Recebemos uma solicitação para recuperar a sua senha.</p>` +
      `<p><a href="${escapeHtml(link)}">Clique aqui para cadastrar uma nova senha</a></p>` +
      `<p>Se você não fez essa solicitação, ignore este e-mail.</p>`;

    // Sem servidor de e-mail configurado (ambiente de desenvolvimento), o link aparece no console
    if (!process.env.MAIL_HOST) {
      console.log(`[MAIL_HOST não configurado] E-mail para ${email}:\n${text}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT) || 587,
      secure: process.env.MAIL_SECURE === "true",
      auth: process.env.MAIL_USER
        ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
        : undefined,
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM || "Projeto P1 <nao-responda@exemplo.com>",
      to: email,
      subject: "Recuperar senha",
      text,
      html,
    });
  }
}
