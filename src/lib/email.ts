import nodemailer from "nodemailer";
import QRCode from "qrcode";
import { createCanvas, loadImage, GlobalFonts, type Image } from "@napi-rs/canvas";
import path from "path";

let cachedTicketTemplatePromise: Promise<Image> | null = null;

function getTicketTemplateImage(): Promise<Image> {
  if (!cachedTicketTemplatePromise) {
    const templatePath = path.join(process.cwd(), "public", "ticket-template.png");
    cachedTicketTemplatePromise = loadImage(templatePath).catch((err) => {
      cachedTicketTemplatePromise = null;
      throw err;
    });
  }
  return cachedTicketTemplatePromise;
}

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

  // Load cached ticket template (1.58MB PNG read once per warm serverless instance)
  const templateImage = await getTicketTemplateImage();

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

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function drawRoundedRect(
  ctx: ReturnType<ReturnType<typeof createCanvas>["getContext"]>,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateDonationCardBuffer(
  orderCode: string,
  customerName: string,
  donationAmount: number
): Promise<Buffer> {
  if (!GlobalFonts.has("DVNSpace")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "DVN-Space-fls4ft.ttf"),
      "DVNSpace"
    );
  }
  if (!GlobalFonts.has("DancingScript")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "DancingScript.ttf"),
      "DancingScript"
    );
  }
  if (!GlobalFonts.has("CardSans")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "fonts", "DejaVuSans.ttf"),
      "CardSans"
    );
  }
  if (!GlobalFonts.has("CardSansBold")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "fonts", "DejaVuSans-Bold.ttf"),
      "CardSansBold"
    );
  }
  if (!GlobalFonts.has("CardSansItalic")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "fonts", "DejaVuSans-Oblique.ttf"),
      "CardSansItalic"
    );
  }

  const width = 1200;
  const height = 1500;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Warm Tết cream radial gradient background
  const bgGrad = ctx.createRadialGradient(width / 2, 420, 80, width / 2, height / 2, 1050);
  bgGrad.addColorStop(0, "#FFFDF7");
  bgGrad.addColorStop(0.55, "#FDF3E1");
  bgGrad.addColorStop(1, "#F7E2BC");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative golden rings
  ctx.save();
  ctx.strokeStyle = "rgba(217, 119, 6, 0.12)";
  ctx.lineWidth = 2;
  for (const radius of [360, 440, 520]) {
    ctx.beginPath();
    ctx.arc(width / 2, 620, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Outer crimson border frame
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 36);
  ctx.strokeStyle = "#8B1E1E";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Inner gold border frame
  drawRoundedRect(ctx, 68, 68, width - 136, height - 136, 26);
  ctx.strokeStyle = "#D97706";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Corner gold dots
  const corners = [
    [92, 92],
    [width - 92, 92],
    [92, height - 92],
    [width - 92, height - 92],
  ];
  ctx.fillStyle = "#D97706";
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top header pill
  drawRoundedRect(ctx, 220, 128, width - 440, 56, 28);
  ctx.fillStyle = "#8B1E1E";
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FEF3C7";
  ctx.font = '20px "CardSansBold", sans-serif';
  ctx.fillText("ĐÊM NHẠC THIỆN NGUYỆN • ĐỌNG LẠI TRONG TIM 2027", width / 2, 157);

  // Main title
  ctx.fillStyle = "#8B1E1E";
  ctx.font = '82px "DancingScript", serif';
  ctx.fillText("Thiệp Tri Ân Tấm Lòng", width / 2, 290);

  // Divider line with gold dot
  ctx.strokeStyle = "#D97706";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 358);
  ctx.lineTo(565, 358);
  ctx.moveTo(635, 358);
  ctx.lineTo(880, 358);
  ctx.stroke();
  ctx.fillStyle = "#D97706";
  ctx.beginPath();
  ctx.arc(width / 2, 358, 6, 0, Math.PI * 2);
  ctx.fill();

  // Subtitle
  ctx.fillStyle = "#5C3D2E";
  ctx.font = '25px "CardSans", sans-serif';
  ctx.fillText("Ban Tổ Chức Đọng Band trân trọng ghi nhận và cảm ơn", width / 2, 435);

  // Donor Name (dynamically scaled)
  const displayName = (customerName || "Nhà hảo tâm ẩn danh").trim();
  let nameFontSize = 72;
  ctx.font = `${nameFontSize}px "DVNSpace", "CardSansBold", sans-serif`;
  while (ctx.measureText(displayName).width > 940 && nameFontSize > 30) {
    nameFontSize -= 2;
    ctx.font = `${nameFontSize}px "DVNSpace", "CardSansBold", sans-serif`;
  }
  ctx.fillStyle = "#991B1B";
  ctx.fillText(displayName, width / 2, 540);

  // Amount highlight card
  drawRoundedRect(ctx, 180, 625, width - 360, 215, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#78350F";
  ctx.font = '22px "CardSansBold", sans-serif';
  ctx.fillText("ĐÃ CHUNG TAY ĐÓNG GÓP TÙY TÂM", width / 2, 678);

  const formattedAmount = `${new Intl.NumberFormat("vi-VN").format(donationAmount)} VNĐ`;
  ctx.fillStyle = "#B91C1C";
  ctx.font = '56px "CardSansBold", sans-serif';
  ctx.fillText(formattedAmount, width / 2, 745);

  ctx.fillStyle = "#5C3D2E";
  ctx.font = '21px "CardSans", sans-serif';
  ctx.fillText("100% trao tặng trực tiếp đến Làng Trẻ em SOS Gò Vấp", width / 2, 804);

  // Heartfelt message & concert theme
  ctx.fillStyle = "#4A2C1D";
  ctx.font = '24px "CardSans", sans-serif';
  ctx.fillText("Sự sẻ chia của bạn là món quà Xuân ấm áp và ý nghĩa nhất", width / 2, 920);
  ctx.fillText("dành cho các em nhỏ dịp Tết đến Xuân về.", width / 2, 962);

  ctx.fillStyle = "#92400E";
  ctx.font = '28px "CardSansItalic", serif';
  ctx.fillText("“Gói chuyện năm qua – Mở mùa thương mới”", width / 2, 1045);

  // Verification metadata card
  drawRoundedRect(ctx, 130, 1110, width - 260, 150, 20);
  ctx.fillStyle = "rgba(139, 30, 30, 0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(139, 30, 30, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const dateStr = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());

  ctx.fillStyle = "#7F1D1D";
  ctx.font = '25px "CardSansBold", sans-serif';
  ctx.fillText(`Mã ghi nhận đóng góp: ${orderCode}`, width / 2, 1156);

  ctx.fillStyle = "#5C3D2E";
  ctx.font = '20px "CardSans", sans-serif';
  ctx.fillText(`Ngày ghi nhận: ${dateStr}  •  STK MB Bank 6070607062006 (NĐ 93/2021/NĐ-CP)`, width / 2, 1202);

  ctx.fillStyle = "#78350F";
  ctx.font = '18px "CardSans", sans-serif';
  ctx.fillText("Sao kê công khai trước 16/01/2027 tại donglaitrongtim.online & Fanpage Đọng Band", width / 2, 1236);

  // Signature line
  ctx.fillStyle = "#8B1E1E";
  ctx.font = '24px "CardSansBold", sans-serif';
  ctx.fillText("BAN TỔ CHỨC ĐỌNG BAND", width / 2, 1320);

  // Clear legal note (not an entry ticket)
  ctx.fillStyle = "#7C5A46";
  ctx.font = '18px "CardSansItalic", sans-serif';
  ctx.fillText(
    "* Chứng nhận ghi nhận đóng góp thiện nguyện — Không có giá trị thay thế vé vào cửa *",
    width / 2,
    1382
  );

  return canvas.toBuffer("image/png");
}

export async function sendTicketEmail(order: TicketOrder) {
  try {
    if (order.ticketQuantity === 0) {
      const safeName = escapeHtml(order.customerName);
      const cardBuffer = await generateDonationCardBuffer(
        order.orderCode,
        order.customerName,
        order.donationAmount || order.totalAmount
      );
      const cardBase64 = cardBuffer.toString("base64");
      const amountText = new Intl.NumberFormat("vi-VN").format(
        order.donationAmount || order.totalAmount
      );

      const donationMailOptions = {
        from: `"Đọng Band" <${process.env.SMTP_USER}>`,
        to: order.customerEmail,
        subject: `[Đọng Lại Trong Tim 2027] Thiệp Tri Ân & Xác Nhận Đóng Góp - ${order.orderCode}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #3E2723; background-color: #FDFBF7; padding: 24px; border-radius: 12px; border: 1px solid #EAE0D5;">
            <h2 style="color: #8B1E1E; text-align: center; margin-top: 0;">Cảm ơn tấm lòng vàng của bạn!</h2>
            <p>Chào <strong>${safeName}</strong>,</p>
            <p>Ban Tổ Chức <strong>Đọng Band</strong> trân trọng xác nhận đã nhận được khoản đóng góp thiện nguyện của bạn cho chương trình <strong>Đêm nhạc acoustic thiện nguyện “Đọng Lại Trong Tim 2027”</strong>.</p>

            <div style="background-color: #fff; padding: 16px; border-radius: 10px; border: 1px solid #EAE0D5; margin: 20px 0;">
              <p style="margin: 6px 0;"><strong>Mã ghi nhận đóng góp:</strong> <span style="font-family: monospace; color: #8B1E1E; font-weight: bold;">${order.orderCode}</span></p>
              <p style="margin: 6px 0;"><strong>Hình thức:</strong> Đóng góp thiện nguyện tùy tâm (Không kèm vé tham dự)</p>
              <p style="margin: 6px 0;"><strong>Đơn vị thụ hưởng:</strong> Làng Trẻ em SOS Gò Vấp (TP. Hồ Chí Minh)</p>
              <hr style="border: 0; border-top: 1px solid #EAE0D5; margin: 12px 0;" />
              <p style="margin: 6px 0;"><strong>Số tiền đóng góp:</strong> <span style="color: #B91C1C; font-weight: bold; font-size: 18px;">${amountText}đ</span> (100% gửi trọn về Làng)</p>
            </div>

            <div style="text-align: center; margin: 28px 0;">
              <p style="font-size: 14px; color: #8B5A33; margin-bottom: 12px;">Đọng Band xin gửi tặng bạn <strong>Thiệp Tri Ân điện tử</strong> dưới đây như một lời cảm ơn chân thành:</p>
              <img src="cid:donation_card" alt="Thiệp Tri Ân Đọng Lại Trong Tim 2027" style="width: 100%; max-width: 520px; border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.12);" />
            </div>

            <p style="font-size: 13px; color: #6D4C41; background-color: #FFFBEB; padding: 12px; border-radius: 8px; border: 1px solid #FDE68A;">
              <strong>Cam kết minh bạch:</strong> Toàn bộ sao kê tài khoản thiện nguyện riêng MB Bank <strong>6070607062006</strong> và chứng từ bàn giao cho Làng Trẻ em SOS Gò Vấp sẽ được công khai chậm nhất ngày <strong>16/01/2027</strong> tại <a href="https://donglaitrongtim.online/chinh-sach/minh-bach-quy" style="color: #B45309;">donglaitrongtim.online</a> và Fanpage Đọng Band.<br/>
              <em>* Lưu ý: Đây là chứng nhận ghi nhận đóng góp thiện nguyện, không có giá trị thay thế vé vào cửa.</em>
            </p>

            <p>Kính chúc bạn và gia đình một mùa Xuân bình an, ấm áp!</p>
            <p>Trân trọng,<br/><strong>Ban Tổ Chức Đọng Band</strong></p>
          </div>
        `,
        attachments: [
          {
            filename: `thiep-tri-an-dong-lai-trong-tim-${order.orderCode}.png`,
            content: cardBase64,
            encoding: "base64",
            cid: "donation_card",
          },
        ],
      };

      await transporter.sendMail(donationMailOptions);
      return;
    }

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
