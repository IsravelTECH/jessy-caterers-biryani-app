import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Campaign Config (2000 Buckets Cap)
  await prisma.campaignConfig.upsert({
    where: { id: 'christmas-2026' },
    update: {},
    create: {
      id: 'christmas-2026',
      title: 'Jessy Caterers Christmas Biryani Bucket',
      maxBuckets: 2000,
      bucketPrice: 999,
    },
  });

  // 2. Area Admins (A, B, C)
  const areaAdmins = [
    {
      areaCode: 'A',
      zoneName: 'Zone A — North & Central Hub',
      adminName: 'Arun Kumar (Admin A)',
      phone: '+91 98401 11223',
      address: 'No. 42, St. Marys Christmas Kitchen, Anna Nagar East, Chennai - 600102',
      pincodeRange: '600001 – 600040, 600102',
    },
    {
      areaCode: 'B',
      zoneName: 'Zone B — South & OMR Hub',
      adminName: 'Blessy Thomas (Admin B)',
      phone: '+91 98402 44556',
      address: 'Plot 18, Bethlehem Avenue, Velachery Main Road, Chennai - 600042',
      pincodeRange: '600041 – 600080, 600096',
    },
    {
      areaCode: 'C',
      zoneName: 'Zone C — West & Suburban Hub',
      adminName: 'Caleb Joseph (Admin C)',
      phone: '+91 98403 77889',
      address: 'No. 9, Royal Feast Pavilion, Porur Trunk Road, Chennai - 600116',
      pincodeRange: '600081 – 600125',
    },
  ];

  for (const admin of areaAdmins) {
    await prisma.areaAdmin.upsert({
      where: { areaCode: admin.areaCode },
      update: {},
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
