import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Campaign Config (1000 Buckets Cap, ₹2,200 Chicken / ₹3,400 Mutton)
  await prisma.campaignConfig.upsert({
    where: { id: 'christmas-2026' },
    update: {
      maxBuckets: 1000,
      bucketPrice: 2200,
    },
    create: {
      id: 'christmas-2026',
      title: 'Jessy Caterers Christmas Biryani Bucket',
      maxBuckets: 1000,
      bucketPrice: 2200,
    },
  });

  // 2. Area Admins (A, B, C)
  const areaAdmins = [
    {
      areaCode: 'A',
      zoneName: 'Zone A — Thirunindravur',
      adminName: 'Admin A — Thirunindravur Hub',
      phone: '+91 9629231504',
      address:
        'Jessy Caterers, 528, Ponnamal Nagar, Nadukuthagai, Thirunindravur, Tamil Nadu 602024',
      pincodeRange: '602024',
    },
    {
      areaCode: 'B',
      zoneName: 'Zone B — Avadi',
      adminName: 'Admin B — Avadi Hub',
      phone: '+91 8148272300',
      address:
        'APR Party Hall, 3, Jothi Ramalingam St, near Avadi Bus Depot, Bhaktavatsala Puram, Vasantham Nagar, Bakthavachalapuram, Avadi, Tamil Nadu 600054',
      pincodeRange: '600054',
    },
    {
      areaCode: 'C',
      zoneName: 'Zone C — Padi (TVS Lucas)',
      adminName: 'Admin C — Padi Pickup Hub',
      phone: '+91 9962970100',
      address:
        'Padi — TVS Lucas (Under the Bridge), Padi, Chennai',
      pincodeRange: '600050',
    },
  ];

  for (const admin of areaAdmins) {
    await prisma.areaAdmin.upsert({
      where: { areaCode: admin.areaCode },
      update: {
        zoneName: admin.zoneName,
        adminName: admin.adminName,
        phone: admin.phone,
        address: admin.address,
        pincodeRange: admin.pincodeRange,
      },
      create: admin,
    });
  }

  // 3. Login Accounts (Fresh Production Credentials)
  // Remove old demo usernames if they exist
  await prisma.userAccount.deleteMany({
    where: {
      username: { in: ['superadmin', 'adminA', 'adminB', 'adminC'] },
    },
  });

  const accounts = [
    {
      username: 'jc_superadmin',
      passwordHash: await bcrypt.hash('JC@Xmas#2026!Super', 10),
      role: 'SUPER_ADMIN',
      areaCode: null,
      displayName: 'Jessy Caterers Super Admin',
    },
    {
      username: 'jc_thirunindravur',
      passwordHash: await bcrypt.hash('JC@Thirunin#2026', 10),
      role: 'ADMIN',
      areaCode: 'A',
      displayName: 'Thirunindravur Hub Admin',
    },
    {
      username: 'jc_avadi',
      passwordHash: await bcrypt.hash('JC@Avadi#2026', 10),
      role: 'ADMIN',
      areaCode: 'B',
      displayName: 'Avadi Hub Admin',
    },
    {
      username: 'jc_padi',
      passwordHash: await bcrypt.hash('JC@Padi#2026', 10),
      role: 'ADMIN',
      areaCode: 'C',
      displayName: 'Padi Hub Admin',
    },
  ];

  for (const acc of accounts) {
    await prisma.userAccount.upsert({
      where: { username: acc.username },
      update: {
        passwordHash: acc.passwordHash,
        role: acc.role,
        areaCode: acc.areaCode,
        displayName: acc.displayName,
      },
      create: acc,
    });
  }

  console.log('Seeded Jessy Caterers Christmas Biryani DB (fresh, 0 orders) successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
