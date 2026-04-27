const mongoose = require('mongoose');
const dns = require("dns")

dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
])

const connectDB = async () => {
    try {
        // Debug log for MONGO_URI
        console.log('Attempting to connect to MongoDB...');
        console.log('DEBUG: Using URI:', process.env.MONGO_URI);

        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not defined in environment variables');
        }

        // 2. Fix MongoDB connection
        await mongoose.connect(process.env.MONGO_URI, { 
            serverSelectionTimeoutMS: 5000 
        });
        
        console.log('MongoDB Connected...');
    } catch (err) {
        console.warn('⚠️  MongoDB connection failed:', err.message);
        if (err.message.includes('ECONNREFUSED')) {
            console.warn('💡 Tip: Check if your MongoDB Atlas IP Whitelist allows this connection or if you have a local firewall blocking it.');
        }
        console.warn('⚠️  Server will continue — DB-dependent APIs may not work.');
    }
};

module.exports = connectDB;
