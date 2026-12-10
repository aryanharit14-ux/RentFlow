const mongoose = require('mongoose');

let pendingConnection;

async function connectDB() {
    if (mongoose.connection.readyState === 1) return true;
    if (pendingConnection) return pendingConnection;

    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) {
        console.warn('[DB] Neither MONGO_URI nor MONGODB_URI is set.');
        return false;
    }

    pendingConnection = mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 })
        .then(() => {
            console.log('[DB] MongoDB connected successfully.');
            return true;
        })
        .catch(err => {
            console.warn('[DB] MongoDB connection failed:', err.name, err.cause?.code || err.code || '',
                ...Array.from(err.reason?.servers?.values?.() || [], server => server.error?.cause?.code || server.error?.code || server.type));
            return false;
        })
        .finally(() => { pendingConnection = undefined; });
    return pendingConnection;
}

module.exports = connectDB;
