const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/users.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(DATA_FILE))) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}

// Ensure file exists
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]');
}

const db = {
    users: {
        findAll: async () => {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(data || '[]');
        },
        findOne: async (query) => {
            const users = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
            return users.find(u =>
                (query.email && u.email === query.email) ||
                (query.googleId && u.googleId === query.googleId) ||
                (query.phone && u.phone === query.phone)
            );
        },
        save: async (user) => {
            const users = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
            const index = users.findIndex(u => u.id === user.id || u.email === user.email);

            if (!user.id) user.id = crypto.randomUUID(); // Add ID if missing

            if (index >= 0) {
                users[index] = { ...users[index], ...user };
            } else {
                users.push(user);
            }
            fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
            return user;
        }
    }
};

module.exports = db;
