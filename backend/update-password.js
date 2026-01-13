const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const bcrypt = require('bcryptjs');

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

const updateUserPassword = async () => {
  try {
    await connectDB();

    // Find the admin user
    const user = await User.findOne({ username: 'admin' });
    
    if (!user) {
      console.log('No admin user found in database!');
      process.exit(0);
    }

    console.log('Updating admin user password...');
    
    // Set the plain text password - the pre-save hook will hash it
    user.password = 'admin123'; // This will be hashed by the pre-save hook
    
    await user.save();
    
    console.log('Password updated successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    
    // Verify the password
    const isValid = await user.comparePassword('admin123');
    console.log('Password verification:', isValid);
    
    process.exit(0);
  } catch (error) {
    console.error('Error updating user password:', error);
    process.exit(1);
  }
};

updateUserPassword();