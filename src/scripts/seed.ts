import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const rootUsername = process.env.ADMIN_USERNAME || 'DLTT2027';
  const rootPassword = process.env.ADMIN_PASSWORD || 'dongband2025@';

  // 1. Giữ nguyên tài khoản gốc DLTT2027 làm Super Admin (Nhật Quang)
  const existingRoot = await prisma.admin.findUnique({
    where: { username: rootUsername },
  });

  if (!existingRoot) {
    const hashedPassword = await bcrypt.hash(rootPassword, 10);
    await prisma.admin.create({
      data: {
        username: rootUsername,
        password: hashedPassword,
        displayName: 'Nhật Quang',
        role: 'SUPER_ADMIN',
        mustChangePassword: false,
      },
    });
    console.log(`Created root Super Admin: ${rootUsername} (Nhật Quang)`);
  } else {
    await prisma.admin.update({
      where: { username: rootUsername },
      data: {
        displayName: 'Nhật Quang',
        role: 'SUPER_ADMIN',
        mustChangePassword: false,
      },
    });
    console.log(`Updated root Super Admin: ${rootUsername} (Nhật Quang)`);
  }

  // 2. Tạo danh sách các tài khoản thành viên BTC mới với mật khẩu mặc định DLTT2027
  const defaultPasswordHash = await bcrypt.hash('DLTT2027', 10);

  const staffAccounts = [
    { username: 'quynhanhDLTT', displayName: 'Quỳnh Anh', role: 'SUPER_ADMIN' },
    { username: 'quocvietDLTT', displayName: 'Quốc Việt', role: 'STAFF' },
    { username: 'ngochuyenDLTT', displayName: 'Ngọc Huyền', role: 'STAFF' },
    { username: 'quynhnhuDLTT', displayName: 'Quỳnh Như', role: 'STAFF' },
    { username: 'tritrungDLTT', displayName: 'Trí Trung', role: 'STAFF' },
    { username: 'ngocquyDLTT', displayName: 'Ngọc Quý', role: 'STAFF' },
  ];

  for (const acc of staffAccounts) {
    const existing = await prisma.admin.findUnique({
      where: { username: acc.username },
    });

    if (!existing) {
      await prisma.admin.create({
        data: {
          username: acc.username,
          password: defaultPasswordHash,
          displayName: acc.displayName,
          role: acc.role,
          mustChangePassword: true,
        },
      });
      console.log(`Created account: ${acc.username} (${acc.displayName} - ${acc.role})`);
    } else {
      console.log(`Account already exists (kept password): ${acc.username}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
