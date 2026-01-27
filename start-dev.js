#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting VegieMart Development Environment...\n');

// Function to run command and pipe output
function runCommand(command, args, cwd, label) {
    return new Promise((resolve, reject) => {
        console.log(`📦 Starting ${label}...`);
        
        const process = spawn(command, args, {
            cwd: cwd,
            stdio: 'pipe',
            shell: true
        });

        process.stdout.on('data', (data) => {
            console.log(`[${label}] ${data.toString().trim()}`);
        });

        process.stderr.on('data', (data) => {
            console.error(`[${label}] ${data.toString().trim()}`);
        });

        process.on('close', (code) => {
            if (code === 0) {
                console.log(`✅ ${label} started successfully`);
                resolve();
            } else {
                console.error(`❌ ${label} failed with code ${code}`);
                reject(new Error(`${label} failed`));
            }
        });

        // Keep process running
        return process;
    });
}

async function startDevelopment() {
    try {
        console.log('🔍 Checking environment...');
        
        // Check if node_modules exist
        const fs = require('fs');
        
        if (!fs.existsSync('node_modules')) {
            console.log('📦 Installing frontend dependencies...');
            await runCommand('npm', ['install'], '.', 'Frontend Install');
        }
        
        if (!fs.existsSync('server/node_modules')) {
            console.log('📦 Installing backend dependencies...');
            await runCommand('npm', ['install'], './server', 'Backend Install');
        }

        console.log('\n🌟 Starting development servers...\n');
        
        // Start backend server
        const backendProcess = spawn('npm', ['run', 'dev'], {
            cwd: './server',
            stdio: 'pipe',
            shell: true
        });

        backendProcess.stdout.on('data', (data) => {
            console.log(`[Backend] ${data.toString().trim()}`);
        });

        backendProcess.stderr.on('data', (data) => {
            console.error(`[Backend] ${data.toString().trim()}`);
        });

        // Wait a bit for backend to start
        setTimeout(() => {
            // Start frontend server
            const frontendProcess = spawn('npm', ['run', 'dev'], {
                cwd: '.',
                stdio: 'pipe',
                shell: true
            });

            frontendProcess.stdout.on('data', (data) => {
                console.log(`[Frontend] ${data.toString().trim()}`);
            });

            frontendProcess.stderr.on('data', (data) => {
                console.error(`[Frontend] ${data.toString().trim()}`);
            });

            console.log('\n🎉 Development environment started!');
            console.log('📱 Frontend: http://localhost:5173');
            console.log('🔧 Backend: http://localhost:5000');
            console.log('🔍 Health Check: http://localhost:5000/api/health');
            console.log('\n💡 Press Ctrl+C to stop all servers\n');

            // Handle graceful shutdown
            process.on('SIGINT', () => {
                console.log('\n🛑 Shutting down development servers...');
                backendProcess.kill();
                frontendProcess.kill();
                process.exit(0);
            });

        }, 3000);

    } catch (error) {
        console.error('❌ Failed to start development environment:', error.message);
        process.exit(1);
    }
}

startDevelopment();