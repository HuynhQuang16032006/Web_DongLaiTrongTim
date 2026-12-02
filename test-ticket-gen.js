const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

async function test() {
  try {
    if (!GlobalFonts.has('DVNSpace')) {
      GlobalFonts.registerFromPath(
        path.join(process.cwd(), 'public', 'DVN-Space-fls4ft.ttf'),
        'DVNSpace'
      );
    }

    const templatePath = path.join(process.cwd(), 'public', 'ticket-template.png');
    const templateImage = await loadImage(templatePath);

    const canvas = createCanvas(templateImage.width, templateImage.height);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(templateImage, 0, 0, templateImage.width, templateImage.height);

    const customerName = 'Huỳnh Nhật Quang';
    const centerX = 1703;
    const textY = 406;
    const maxTextWidth = 440;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ad0606';

    let fontSize = 60;
    ctx.font = `${fontSize}px "DVNSpace"`;
    while (ctx.measureText(customerName).width > maxTextWidth && fontSize > 24) {
      fontSize -= 2;
      ctx.font = `${fontSize}px "DVNSpace"`;
    }

    console.log('Font size:', fontSize, 'Measured width:', Math.round(ctx.measureText(customerName).width));
    ctx.fillText(customerName, centerX, textY);

    const qrBuffer = await QRCode.toBuffer('DLTT123456', {
      margin: 1,
      width: 350,
      color: {
        dark: '#000000',
        light: '#00000000',
      },
    });
    const qrImage = await loadImage(qrBuffer);

    const qrSize = 210;
    const qrX = Math.round(centerX - qrSize / 2);
    const qrY = 635;

    ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync('test-ticket-output.png', buffer);
    console.log('Generated test-ticket-output.png');
  } catch (e) {
    console.error(e);
  }
}

test();
