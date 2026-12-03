import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Campaign Config (1000 Buckets Cap)
  await prisma.campaignConfig.upsert({
    where: { id: 'christmas-2026' },
    update: {
      maxBuckets: 1000,
    },
    create: {
      id: 'christmas-2026',
      title: 'Jessy Caterers Christmas Biryani Bucket',
      maxBuckets: 1000,
      bucketPrice: 999,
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

  // 3. Login Accounts (Super Admin + Area Admins A, B, C)
  const accounts = [
    {
      username: 'superadmin',
      passwordHash: await bcrypt.hash('jessy@super2026', 10),
      role: 'SUPER_ADMIN',
      areaCode: null,
      displayName: 'Jessy Caterers Super Admin',
    },
    {
      username: 'adminA',
      passwordHash: await bcrypt.hash('adminA@2026', 10),
      role: 'ADMIN',
      areaCode: 'A',
      displayName: 'Arun Kumar (Area A)',
    },
    {
      username: 'adminB',
      passwordHash: await bcrypt.hash('adminB@2026', 10),
      role: 'ADMIN',
      areaCode: 'B',
      displayName: 'Blessy Thomas (Area B)',
    },
    {
      username: 'adminC',
      passwordHash: await bcrypt.hash('adminC@2026', 10),
      role: 'ADMIN',
      areaCode: 'C',
      displayName: 'Caleb Joseph (Area C)',
    },
  ];

  for (const acc of accounts) {
    await prisma.userAccount.upsert({
      where: { username: acc.username },
      update: {},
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
          unitPrice: 999,
          totalAmount: 11988,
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
          unitPrice: 999,
          totalAmount: 24975,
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
          unitPrice: 999,
          totalAmount: 7992,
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
