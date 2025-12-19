import { argon2d } from "hash-wasm";

//ARGON HASH
export const hashPassword = async (password: string): Promise<Uint8Array> => {
    const pass = await argon2d({
        password: password,
        salt: crypto.getRandomValues(new Uint8Array(16)),
        parallelism: 4,
        iterations: 3,
        memorySize: 64 * 1024,
        hashLength: 32,
        outputType: 'binary'
    })

    return pass;
}

//ARRAYBUFFER TO BASE64 (to store the encrypted seed in the localStorage)
const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    const bytes = new Uint8Array(buffer);
    let binary = ''

    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}

//SEED ENCRYPTION USING AES-GCM
interface SeedEncryption {
    seedPhrase: string,
    hash: Uint8Array
}

export const seedEncryption = async ({ seedPhrase, hash }: SeedEncryption): Promise<string> => {
    const encoder = new TextEncoder();

    const keyBuffer = new Uint8Array(hash).buffer;

    const Key = await crypto.subtle.importKey(
        'raw',
        keyBuffer,
        { name: 'AES-GCM' },
        false,
        ['encrypt', 'decrypt']
    )

    const iv = crypto.getRandomValues(new Uint8Array(12))
    const encode = encoder.encode(seedPhrase)
    const encryptSeed = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        Key,
        encode
    )

    const Enc = arrayBufferToBase64(encryptSeed);
    return Enc;
}

//BASE64 TO ARRAYBUFFER (to convert back the base64 string into arraybuffer, to pass it inside the function to decrpt the seed)
const Base64ToArrayBuffer = (Base: Base64URLString): ArrayBuffer => {
    const binary = atob(Base);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes.buffer;
}


//SEED DECRYPTION USING AES-GCM
interface SeedDecryption {
    encryptedSeed: Base64URLString,
    hash: Uint8Array,
}

export const seedDecryption = async ({ encryptedSeed, hash }: SeedDecryption)=> {
    const decoder = new TextDecoder();
    const keyBuffer = new ArrayBuffer(hash.length);
    new Uint8Array(keyBuffer).set(hash);

    const key = await crypto.subtle.importKey(
        'raw',
        keyBuffer, 
        { name: 'AES-GCM' },
        false,
        ['decrypt']
    );

    const seed = Base64ToArrayBuffer(encryptedSeed);
    const iv = seed.slice(0, 12);
    const ciphertext = seed.slice(12);

    const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        ciphertext
    );

    return decoder.decode(decrypted);
}