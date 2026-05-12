
async function test() {
    const baseUrl = 'http://localhost:3001'; // Port from previous output

    console.log('--- STARTING ADMIN FLOW TEST ---');

    // 1. Check Status - Should be FALSE
    console.log('\n1. Checking Initial Status (Expect False)...');
    try {
        const res = await fetch(`${baseUrl}/api/system/init-status`);
        const data = await res.json();
        console.log('Status Response:', data);
        if (data.initialized === false) console.log('✅ PASS: System is not initialized.');
        else console.error('❌ FAIL: System should not be initialized.');
    } catch (e) { console.error('Error:', e); }

    // 2. Register Admin
    console.log('\n2. Registering First User (Admin)...');
    try {
        const res = await fetch(`${baseUrl}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Admin Test',
                email: 'admin@test.com',
                password: 'password123'
            })
        });
        const data = await res.json();
        console.log('Register Response:', res.status, data);
        if (res.status === 201) console.log('✅ PASS: Admin created.');
        else console.error('❌ FAIL: Failed to create admin.');
    } catch (e) { console.error('Error:', e); }

    // 3. Check Status - Should be TRUE
    console.log('\n3. Checking Status After Register (Expect True)...');
    try {
        const res = await fetch(`${baseUrl}/api/system/init-status`);
        const data = await res.json();
        console.log('Status Response:', data);
        if (data.initialized === true) console.log('✅ PASS: System is initialized.');
        else console.error('❌ FAIL: System should be initialized.');
    } catch (e) { console.error('Error:', e); }

    // 4. Register Second User - Should FAIL
    console.log('\n4. Attempting Second Register (Expect Fail 403)...');
    try {
        const res = await fetch(`${baseUrl}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Hacker',
                email: 'hacker@test.com',
                password: 'password123'
            })
        });
        const data = await res.json();
        console.log('Register Response:', res.status, data);
        if (res.status === 403) console.log('✅ PASS: Registration blocked.');
        else console.error('❌ FAIL: Registration should be blocked.');
    } catch (e) { console.error('Error:', e); }
}

test();
