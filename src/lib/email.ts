import nodemailer from "nodemailer";
import QRCode from "qrcode";
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import path from "path";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export interface TicketOrder {
  orderCode: string;
  customerName: string;
  customerEmail: string;
  ticketQuantity: number;
  donationAmount: number;
  totalAmount: number;
}

export async function generateTicketImageBuffer(
  orderCode: string,
  customerName: string
): Promise<Buffer> {
  // Load custom font to support Vietnamese
  if (!GlobalFonts.has("DVNSpace")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "DVN-Space-fls4ft.ttf"),
      "DVNSpace"
    );
  }

  // Generate QR Code for check-in (transparent background to blend cleanly on textured paper)
  const qrBuffer = await QRCode.toBuffer(orderCode, {
    margin: 1,
    width: 350,
    color: {
      dark: "#000000",
      light: "#00000000",
    },
  });
  const qrImage = await loadImage(qrBuffer);

  // Load ticket template
  const templatePath = path.join(process.cwd(), "public", "ticket-template.png");
  const templateImage = await loadImage(templatePath);

  const canvas = createCanvas(templateImage.width, templateImage.height);
  const ctx = canvas.getContext("2d");

  // Draw base ticket (transparent background preserved to avoid glow artifacts)
  ctx.drawImage(templateImage, 0, 0, templateImage.width, templateImage.height);

  // Configure text settings for Customer Name
  const centerX = 1703;
  const textY = 406;
  const maxTextWidth = 440;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ad0606"; // Exact red matching the ticket

  // Dynamically fit font size so long names never overflow the right stub
  const displayName = (customerName || "").trim();
  let fontSize = 65;
  ctx.font = `${fontSize}px "DVNSpace"`;
  while (ctx.measureText(displayName).width > maxTextWidth && fontSize > 24) {
    fontSize -= 2;
    ctx.font = `${fontSize}px "DVNSpace"`;
  }
  ctx.fillText(displayName, centerX, textY);

  // Draw QR code centered in the lower section of the right stub
  const qrSize = 210;
  const qrX = Math.round(centerX - qrSize / 2);
  const qrY = 635;
  ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

  return canvas.toBuffer("image/png");
}

export async function sendTicketEmail(order: TicketOrder) {
  try {
    const ticketBuffer = await generateTicketImageBuffer(order.orderCode, order.customerName);
    const ticketBase64 = ticketBuffer.toString("base64");

    const mailOptions = {
      from: `"Đọng Band" <${process.env.SMTP_USER}>`,
      to: order.customerEmail,
      subject: `[Đọng Lại Trong Tim] Xác nhận đặt vé thành công - ${order.orderCode}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; color: #3E2723; background-color: #FDFBF7; padding: 20px; border-radius: 10px;">
          <h2 style="color: #D47B4A; text-align: center;">Cảm ơn bạn đã ủng hộ Đọng Band!</h2>
          <p>Chào <strong>${order.customerName}</strong>,</p>
          <p>Chúng tôi đã nhận được thanh toán của bạn cho show diễn "Đọng Lại Trong Tim". Đây là thông tin vé của bạn:</p>
          
          <div style="background-color: #fff; padding: 15px; border-radius: 8px; border: 1px solid #EAE0D5; margin: 20px 0;">
            <p><strong>Mã đơn hàng:</strong> ${order.orderCode}</p>
            <p><strong>Số lượng vé:</strong> ${order.ticketQuantity} vé</p>
            <p><strong>Số tiền vé:</strong> ${new Intl.NumberFormat("vi-VN").format(order.ticketQuantity * 89000)}đ</p>
            <p><strong>Quyên góp thêm:</strong> ${new Intl.NumberFormat("vi-VN").format(order.donationAmount)}đ</p>
            <hr style="border: 0; border-top: 1px solid #EAE0D5; margin: 10px 0;"/>
            <p><strong>Tổng cộng:</strong> <span style="color: #D47B4A; font-weight: bold; font-size: 18px;">${new Intl.NumberFormat("vi-VN").format(order.totalAmount)}đ</span></p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <p style="font-size: 14px; color: #8B5A33; margin-bottom: 10px;">Vui lòng lưu lại hình ảnh vé dưới đây và xuất trình mã QR tại cửa sự kiện để check-in:</p>
            <img src="cid:ticket" alt="Vé tham dự Đọng Lại Trong Tim" style="width: 100%; max-width: 600px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" />
          </div>

          <h4 style="color: #8B5A33;">Thông tin sự kiện:</h4>
          <ul>
            <li><strong>Thời gian:</strong> 17h30 Thứ Bảy, ngày 09/01/2027</li>
            <li><strong>Địa điểm:</strong> Nhà hàng hoa viên Đệ Nhất (21 Hoàng Việt, Phường Tân Sơn Nhất, TP. Hồ Chí Minh)</li>
          </ul>

          <p>Hẹn gặp bạn tại đêm nhạc!</p>
          <p>Thân mến,<br/><strong>Đọng Band</strong></p>
        </div>
      `,
      attachments: [
        {
          filename: `ve-dong-lai-trong-tim-${order.orderCode}.png`,
          content: ticketBase64,
          encoding: "base64",
          cid: "ticket",
        },
      ],
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error generating or sending ticket email:", error);
    throw error;
  }
}
