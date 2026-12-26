const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const {
  User, UserRole, Company, Location, Employee,
  ProductCategory, UnitOfMeasurement, Product, ProductType, ProductVariant,
  BillOfMaterial, BOMItem,
  SupplierCategory, Supplier, RawMaterialCategory, RawMaterial, SupplierMaterial,
  Purchase, PurchaseItem, GoodsReceipt, GoodsReceiptItem,
  Inventory, InventoryBalance, InventoryTransaction, InventoryBatch,
  ProductionPlan, ProductionOrder, ProductionTeam, ProductionTeamMember, ProductionAssignment, ProductionBatchModel,
  MaterialIssue, MaterialIssueItem, ProductionOutputReport,
  QualityInspectionTemplate, QualityInspection, NonConformance,
  PackagingConfiguration, PackingOrder, PackingBatch,
  Customer, SalesOrder, SalesOrderItem, SalesInvoice, SalesPayment,
  MarketingArea, MarketingProspect, MarketingVisit, MarketingDailyReport, MarketingTarget, MarketingLead,
  RefreshSession, PasswordResetToken, AuditLog
} = require('./models');

async function cleanDatabase() {
  const mongoUri = process.env.DATABASE_URL || 'mongodb+srv://manifacture:vijayaprakash1403@cluster0.ixi50bp.mongodb.net/manifacturing';
  console.log('Connecting to MongoDB database...');

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully.');

    console.log('Wiping all demo/dummy data from collections...');

    // Clear all collections
    const collections = Object.keys(mongoose.connection.collections);
    for (const collectionName of collections) {
      await mongoose.connection.collections[collectionName].deleteMany({});
      console.log(`Cleared collection: ${collectionName}`);
    }

    console.log('\nCreating clean company profile & Owner Admin account...');

    // 1. Create Default Company
    const company = await Company.create({
      name: 'Villzone ERP Manufacturing Pvt Ltd',
      code: 'VILLZONE',
      registeredAddress: 'Registered HQ',
      contactNumber: '+91-0000000000',
      email: 'contact@villzone.in',
      status: 'ACTIVE',
    });

    // 2. Create Owner Admin User
    const email = 'manufacture@villzone.in';
    const username = 'manufacture@villzone.in';
    const rawPassword = 'villzone!';
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const ownerUser = await User.create({
      email,
      username,
      passwordHash,
      fullName: 'Villzone Owner Admin',
      role: UserRole.OWNER_ADMIN,
      isActive: true,
    });

    // 3. Create Standard Units of Measurement
    console.log('Seeding standard Units of Measurement...');
    await UnitOfMeasurement.create([
      { companyId: company.id, name: 'Kilogram', symbol: 'kg', category: 'Mass', conversionFactor: 1.0, isActive: true },
      { companyId: company.id, name: 'Gram', symbol: 'g', category: 'Mass', conversionFactor: 0.001, isActive: true },
      { companyId: company.id, name: 'Metric Ton', symbol: 'MT', category: 'Mass', conversionFactor: 1000.0, isActive: true },
      { companyId: company.id, name: 'Litre', symbol: 'L', category: 'Volume', conversionFactor: 1.0, isActive: true },
      { companyId: company.id, name: 'Piece', symbol: 'pcs', category: 'Unit', conversionFactor: 1.0, isActive: true },
      { companyId: company.id, name: 'Carton', symbol: 'ctn', category: 'Unit', conversionFactor: 1.0, isActive: true },
    ]);

    console.log('\n======================================================');
    console.log('Database Clean Reset Completed Successfully!');
    console.log('All demo locations, branches, employees, products, and operational records removed.');
    console.log('\nOwner Admin Credentials:');
    console.log(`Email / Username: ${email}`);
    console.log(`Password:         ${rawPassword}`);
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error cleaning database:', err);
    process.exit(1);
  }
}

cleanDatabase();
