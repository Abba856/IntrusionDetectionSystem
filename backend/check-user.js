const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ids_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const checkUser = async () => {
  try {
    await connectDB();

    // Find the admin user
    const user = await User.findOne({ username: 'admin' });
    
    if (!user) {
      console.log('No admin user found in database!');
      process.exit(0);
    }

    console.log('User found in database:');
    console.log('- ID:', user._id);
    console.log('- Username:', user.username);
    console.log('- Email:', user.email);
    console.log('- Role:', user.role);
    console.log('- Password hash length:', user.password.length);
    console.log('- Is Active:', user.isActive);
    console.log('- Created:', user.createdAt);
    
    // Test password comparison
    const bcrypt = require('bcryptjs');
    const isValid = await bcrypt.compare('admin123', user.password);
    console.log('- Password match test for "admin123":', isValid);
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking user:', error);
    process.exit(1);
  }
};

checkUser();