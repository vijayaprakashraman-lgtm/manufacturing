const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { User, UserRole, Company } = require('./models');

async function initOwnerAccount() {
  const mongoUri = process.env.DATABASE_URL || 'mongodb+srv://manifacture:vijayaprakash1403@cluster0.ixi50bp.mongodb.net/manifacturing';
  console.log('Connecting to MongoDB database...');

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully.');

    // Ensure a default company exists
    let company = await Company.findOne({ code: 'VILLZONE' });
    if (!company) {
      company = await Company.create({
        name: 'Villzone ERP Manufacturing Pvt Ltd',
        code: 'VILLZONE',
        registeredAddress: 'Registered HQ',
        contactNumber: '+91-0000000000',
        email: 'contact@villzone.in',
        status: 'ACTIVE',
      });
      console.log('Created default company: Villzone ERP Manufacturing Pvt Ltd');
    }

    const email = 'manufacture@villzone.in';
    const username = 'manufacture@villzone.in';
    const rawPassword = 'villzone!';
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    // Upsert the Owner Admin user
    let ownerUser = await User.findOne({
      $or: [{ email }, { username }, { username: 'manufacture' }]
    });

    if (ownerUser) {
      ownerUser.email = email;
      ownerUser.username = username;
      ownerUser.passwordHash = passwordHash;
      ownerUser.role = UserRole.OWNER_ADMIN;
      ownerUser.isActive = true;
      await ownerUser.save();
      console.log(`Updated existing Owner Admin account: ${email}`);
    } else {
      ownerUser = await User.create({
        email,
        username,
        passwordHash,
        fullName: 'Villzone Owner Admin',
        role: UserRole.OWNER_ADMIN,
        isActive: true,
      });
      console.log(`Created new Owner Admin account: ${email}`);
    }

    console.log('\n=======================================');
    console.log('Owner Account Credentials Ready:');
    console.log(`Username / Email: ${email}`);
    console.log(`Password:         ${rawPassword}`);
    console.log(`Role:             OWNER_ADMIN`);
    console.log('=======================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error initializing owner account:', err);
    process.exit(1);
  }
}

initOwnerAccount();
