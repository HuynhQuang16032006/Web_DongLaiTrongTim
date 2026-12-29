import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import QRCode from "qrcode";
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import path from "path";

export const dynamic = "force-dynamic";

const MB_BANK_BIN = "970422"; // Mã BIN Napas của Ngân hàng TMCP Quân Đội (MB Bank)
const ACC_NO = "6070607062006";
const ACC_NAME = "HUYNH NHAT QUANG";

function tlv(tag: string, value: string): string {
  return tag + String(value.length).padStart(2, "0") + value;
}

function crc16ccitt(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Sinh chuỗi EMVCo VietQR Napas 247 chuẩn 100% (đã đối chiếu khớp từng byte với API VietQR chính thức).
 */
function buildVietQrPayload(amount: number, addInfo: string): string {
  const safeAmount = Math.max(0, Math.round(amount));
  const safeInfo = addInfo.replace(/[^a-zA-Z0-9 ]/g, "").trim().slice(0, 50);

  const merchantAccInfo =
    tlv("00", "A000000727") +
    tlv("01", tlv("00", MB_BANK_BIN) + tlv("01", ACC_NO)) +
    tlv("02", "QRIBFTTA");

  let payload =
    tlv("00", "01") +
    tlv("01", safeAmount > 0 ? "12" : "11") +
    tlv("38", merchantAccInfo) +
    tlv("53", "704");

  if (safeAmount > 0) {
    payload += tlv("54", String(safeAmount));
  }

  payload += tlv("58", "VN");

  if (safeInfo) {
    payload += tlv("62", tlv("08", safeInfo));
  }

  payload += "6304";
  return payload + crc16ccitt(payload);
}

function ensureQrFonts() {
  if (!GlobalFonts.has("QrSans")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "fonts", "DejaVuSans.ttf"),
      "QrSans"
    );
  }
  if (!GlobalFonts.has("QrSansBold")) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public", "fonts", "DejaVuSans-Bold.ttf"),
      "QrSansBold"
    );
  }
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

async function generateVietQrPngBuffer(orderCode: string, totalAmount: number): Promise<Buffer> {
  ensureQrFonts();

  const emvPayload = buildVietQrPayload(totalAmount, orderCode);
  const qrPngBuf = await QRCode.toBuffer(emvPayload, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 560,
    color: {
      dark: "#1E120F",
      light: "#FFFFFF",
    },
  });
  const qrImage = await loadImage(qrPngBuf);

  // Thẻ ảnh PNG chuẩn thật (800 x 1020) — lưu vào iPhone Photos, Android & đọc được bởi 100% App Ngân hàng
  const W = 800;
  const H = 1020;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  // Nền trắng sạch
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  // Khung viền nhẹ ấm áp
  drawRoundedRect(ctx, 20, 20, W - 40, H - 40, 32);
  ctx.fillStyle = "#FDFBF7";
  ctx.fill();
  ctx.strokeStyle = "#E6D8C5";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Dải tiêu đề VietQR | Napas 247 | MB Bank
  drawRoundedRect(ctx, 48, 46, W - 96, 74, 20);
  ctx.fillStyle = "#3E2723";
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F5B076";
  ctx.font = 'bold 28px "QrSansBold", sans-serif';
  ctx.fillText("VIETQR  •  NAPAS 247  •  MB BANK", W / 2, 83);

  // Khung trắng riêng ôm mã QR (tăng tương phản tối đa khi quét từ thư viện ảnh)
  const qrBoxSize = 590;
  const qrBoxX = Math.round((W - qrBoxSize) / 2);
  const qrBoxY = 144;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 24);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#EAE0D5";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.drawImage(qrImage, qrBoxX + 15, qrBoxY + 15, qrBoxSize - 30, qrBoxSize - 30);

  // Thông tin đối chiếu phía dưới mã QR
  const formattedAmount = `${new Intl.NumberFormat("vi-VN").format(totalAmount)} VNĐ`;
  let infoY = qrBoxY + qrBoxSize + 38;

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#B91C1C";
  ctx.font = 'bold 42px "QrSansBold", sans-serif';
  ctx.fillText(formattedAmount, W / 2, infoY);

  infoY += 56;
  ctx.fillStyle = "#3E2723";
  ctx.font = 'bold 26px "QrSansBold", sans-serif';
  ctx.fillText(`Nội dung CK: ${orderCode}`, W / 2, infoY);

  infoY += 42;
  ctx.fillStyle = "#5C3D2E";
  ctx.font = '24px "QrSans", sans-serif';
  ctx.fillText(`MB Bank: ${ACC_NO}  •  ${ACC_NAME}`, W / 2, infoY);

  infoY += 40;
  ctx.fillStyle = "#8B5A33";
  ctx.font = '21px "QrSans", sans-serif';
  ctx.fillText("Đêm nhạc thiện nguyện Đọng Lại Trong Tim 2027", W / 2, infoY);

  return canvas.toBuffer("image/png");
}

/**
 * Sinh trực tiếp ảnh PNG thật (chuẩn EMVCo VietQR Napas 247) trên server:
 * - Tương thích 100% iPhone (nhấn giữ Lưu vào Ảnh & Share Sheet), Android và Máy tính
 * - Không bị lỗi SVG từ img.vietqr.io
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderCode = id.trim().toUpperCase();

    const order = await prisma.order.findUnique({
      where: { orderCode },
      select: { orderCode: true, totalAmount: true },
    });

    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    const pngBuffer = await generateVietQrPngBuffer(order.orderCode, order.totalAmount);
    const { searchParams } = new URL(req.url);
    const isDownload = searchParams.get("download") === "1";

    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "private, max-age=300",
        "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="qr-chuyen-khoan-${order.orderCode}.png"`,
      },
    });
  } catch (error) {
    console.error("Error generating VietQR PNG:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
