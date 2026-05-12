
import { networkInterfaces, hostname, platform, arch } from 'os';
import { createHmac } from 'crypto';

function getMacAddress(): string {
    const nets = networkInterfaces();
    const names = Object.keys(nets).sort();
    for (const name of names) {
        for (const net of nets[name]!) {
            if (net.mac && net.mac !== '00:00:00:00:00:00' && !net.internal) {
                return net.mac;
            }
        }
    }
    return 'UNKNOWN_MAC';
}

const mac = getMacAddress();
const info = `${hostname()}-${platform()}-${arch()}-${mac}`;
const hash = createHmac('sha256', 'MACHINE_ID_SALT')
    .update(info)
    .digest('hex')
    .substring(0, 8)
    .toUpperCase();

console.log(`${hash.substring(0, 4)}-${hash.substring(4, 8)}`);
