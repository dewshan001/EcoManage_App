const mongoose = require('mongoose');
const dns = require('node:dns');

// Mongoose's internal driver ignores dns.setServers().
// We must provide a custom lookup function that uses
// our own Resolver pointing at public DNS servers (1.1.1.1, 8.8.8.8)
// to bypass the broken OS/ISP resolver.
const resolver = new dns.promises.Resolver();
resolver.setServers(['1.1.1.1', '8.8.8.8']);

const customLookup = async (hostname, options, callback) => {
    // Handle case where options is the callback
    if (typeof options === 'function') {
        callback = options;
        options = {};
    }
    try {
        const addresses = await resolver.resolve4(hostname);
        if (addresses && addresses.length > 0) {
            callback(null, addresses[0], 4);
            return;
        }
        throw new Error('No IPv4 addresses found');
    } catch (err) {
        // Try IPv6 as fallback
        try {
            const addresses6 = await resolver.resolve6(hostname);
            if (addresses6 && addresses6.length > 0) {
                callback(null, addresses6[0], 6);
                return;
            }
        } catch (err6) {}
        callback(new Error(`DNS lookup failed for ${hostname}: ${err.message}`));
    }
};

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            lookup: customLookup,
            serverSelectionTimeoutMS: 15000,
            family: 4,
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
