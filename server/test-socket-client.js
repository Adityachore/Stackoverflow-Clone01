import dotenv from 'dotenv';
dotenv.config();

import jwt from 'jsonwebtoken';
import { io } from 'socket.io-client';

(async () => {
  try {
    console.log('🔬 Starting Socket.IO integration test');

    // Get two users from API
    const res = await fetch('http://localhost:5000/user/getalluser');
    const usersPayload = await res.json();
    let users = usersPayload.data || usersPayload.users || usersPayload || [];
    if (!Array.isArray(users)) users = [];
    if (users.length < 2) {
      console.error('Need at least two users in DB to run this test');
      return process.exit(1);
    }

    const userA = users[0];
    const userB = users[1];

    console.log('Using users:');
    console.log('User A:', userA._id, userA.name);
    console.log('User B:', userB._id, userB.name);

    const secret = process.env.JWT_SECRET;
    const tokenA = jwt.sign({ id: userA._id }, secret, { expiresIn: '7d' });
    const tokenB = jwt.sign({ id: userB._id }, secret, { expiresIn: '7d' });

    // Create socket clients
    const sockA = io('http://localhost:5000');
    const sockB = io('http://localhost:5000');

    sockA.on('connect', () => {
      console.log('sockA connected', sockA.id);
      sockA.emit('register', userA._id);

      sockA.on('friend_request_accepted', (payload) => {
        console.log('sockA received friend_request_accepted:', payload);
      });
    });

    sockB.on('connect', () => {
      console.log('sockB connected', sockB.id);
      sockB.emit('register', userB._id);

      sockB.on('friend_request_received', (payload) => {
        console.log('sockB received friend_request_received:', payload);
      });
    });

    // Wait a bit for sockets to connect
    await new Promise(r => setTimeout(r, 1000));

    console.log('\n1) Sending friend request from User A -> User B (HTTP call)');
    let response = await fetch(`http://localhost:5000/api/friends/request/${userB._id}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    let body = await response.json();
    console.log('HTTP response:', response.status, body.message || JSON.stringify(body));

    // Wait for socket event
    await new Promise(r => setTimeout(r, 1000));

    console.log('\n2) Accepting friend request as User B -> triggers event to User A');
    response = await fetch(`http://localhost:5000/api/friends/accept/${userA._id}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${tokenB}` }
    });
    body = await response.json();
    console.log('HTTP response:', response.status, body.message || JSON.stringify(body));

    // Wait for socket event
    await new Promise(r => setTimeout(r, 1000));

    sockA.close();
    sockB.close();

    console.log('\n✅ Socket.IO friend-request integration test complete');
    process.exit(0);
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
