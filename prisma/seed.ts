import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Campaign Config (1000 Buckets Cap, ₹2,999/bucket)
  await prisma.campaignConfig.upsert({
    where: { id: 'christmas-2026' },
    update: {
      maxBuckets: 1000,
      bucketPrice: 2999,
    },
    create: {
      id: 'christmas-2026',
      title: 'Jessy Caterers Christmas Biryani Bucket',
      maxBuckets: 1000,
      bucketPrice: 2999,
    },
  });

  // 2. Area Admins (A, B, C)
  const areaAdmins = [
    {
      areaCode: 'A',
      zoneName: 'Zone A — Thirunindravur',
      adminName: 'Admin A — Thirunindravur Hub',
      phone: '9629231504',
      address:
        'Jessy Caterers, 528, Ponnamal Nagar, Nadukuthagai, Thirunindravur, Tamil Nadu 602024',
      pincodeRange: '602024',
    },
    {
      areaCode: 'B',
      zoneName: 'Zone B — Avadi',
      adminName: 'Admin B — Avadi Hub',
      phone: '8148272300',
      address:
        'APR Party Hall, 3, Jothi Ramalingam St, near Avadi Bus Depot, Bhaktavatsala Puram, Vasantham Nagar, Bakthavachalapuram, Avadi, Tamil Nadu 600054',
      pincodeRange: '600054',
    },
    {
      areaCode: 'C',
      zoneName: 'Zone C — Padi (TVS Lucas)',
      adminName: 'Admin C — Padi Pickup Hub',
      phone: '9962970100',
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

  // 4. Sample Initial Orders (so dashboard looks alive immediately)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    await prisma.order.createMany({
      data: [
        {
          orderCode: 'JC-XMAS-1001',
          customerName: 'Michael Fernandes',
          customerPhone: '9876543210',
          address: '14, Rosary Church Lane, Mylapore',
          pincode: '600004',
          areaCode: 'A',
          quantity: 12,
          unitPrice: 2999,
          totalAmount: 12 * 2999,
          paymentMethod: 'UPI',
          paymentStatus: 'PAID',
          status: 'CONFIRMED',
          isOverflowRequest: false,
          overflowBuckets: 0,
        },
        {
          orderCode: 'JC-XMAS-1002',
          customerName: 'Priya Sundaram',
          customerPhone: '9876501234',
          address: '88, Phoenix Enclave, Velachery',
          pincode: '600042',
          areaCode: 'B',
          quantity: 25,
          unitPrice: 2999,
          totalAmount: 25 * 2999,
          paymentMethod: 'CARD',
          paymentStatus: 'PAID',
          status: 'PREPARING',
          isOverflowRequest: false,
          overflowBuckets: 0,
        },
        {
          orderCode: 'JC-XMAS-1003',
          customerName: 'David Rajkumar',
          customerPhone: '9841098410',
          address: '22, Mount Poonamallee Rd, Porur',
          pincode: '600116',
          areaCode: 'C',
          quantity: 8,
          unitPrice: 2999,
          totalAmount: 8 * 2999,
          paymentMethod: 'COD',
          paymentStatus: 'PENDING',
          status: 'CONFIRMED',
          isOverflowRequest: false,
          overflowBuckets: 0,
        },
      ],
    });
  }

  console.log('Seeded Jessy Caterers Christmas Biryani DB successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
