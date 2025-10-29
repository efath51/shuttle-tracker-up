const http = require('http');
const fs = require('fs');
const path = require('path');

const usersDbPath = path.join(__dirname, 'users.json');
const shuttleDbPath = path.join(__dirname, 'shuttleData.json'); 
const PORT = 3000;

const server = http.createServer((req, res) => {
    
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }
    
    
    if (req.url === '/users' && req.method === 'GET') {
        fs.readFile(usersDbPath, 'utf8', (err, data) => {
            if (err) {
                console.error(err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Error reading users database' }));
                return;
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(data);
        });
    } 
    
    else if (req.url === '/users' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            const newUser = JSON.parse(body);
            
            fs.readFile(usersDbPath, 'utf8', (err, data) => {
                if (err) {
                    
                    return;
                }

                const users = JSON.parse(data);
                
                if (users.some(u => u.username.toLowerCase() === newUser.username.toLowerCase())) {
                    res.writeHead(409, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ message: 'Username already exists' }));
                    return;
                }
                
                users.push(newUser);
                
                fs.writeFile(usersDbPath, JSON.stringify(users, null, 2), (err) => {
                    
                    res.writeHead(201, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(newUser));
                });
            });
        });
    }
    
    else if (req.url === '/shuttle' && req.method === 'GET') {
        fs.readFile(shuttleDbPath, 'utf8', (err, data) => {
            if (err) {
                console.error(err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Error reading shuttle data.' }));
                return;
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(data);
        });
    }
    
    else if (req.url === '/shuttle' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            const newShuttleData = JSON.parse(body);
            fs.writeFile(shuttleDbPath, JSON.stringify(newShuttleData, null, 2), (err) => {
                if (err) {
                    console.error(err);
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ message: 'Error writing shuttle data.' }));
                    return;
                }
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Shuttle data updated successfully.' }));
            });
        });
    }
    
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Route not found' }));
    }
});

server.listen(PORT, () => {
    console.log(`🚌 Shuttle server running on http://localhost:${PORT}`);
    console.log('Endpoints available: GET /users, POST /users, GET /shuttle, POST /shuttle');
});

