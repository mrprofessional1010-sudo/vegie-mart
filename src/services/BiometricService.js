/**
 * BiometricService.js
 * Simulates a backend for WebAuthn/Biometric Authentication.
 * Uses localStorage to store credentials (public keys) and user handles.
 * 
 * NOTE: In a real production app, all 'generateOptions' and 'verify' steps
 * MUST be performed on a secure server. This is a frontend-only simulation.
 */

const STORAGE_KEY_CREDENTIALS = 'webauthn_credentials';
const STORAGE_KEY_USERS = 'webauthn_users';

export const BiometricService = {
    // Check if biometric is available on this device
    isAvailable: async () => {
        if (!window.PublicKeyCredential) return false;
        try {
            return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        } catch (e) {
            console.error(e);
            return false;
        }
    },

    // --- Registration (Sign Up) Flow ---

    /**
     * 1. Generate Registration Options
     * Corresponds to: GET /auth/webauthn/register/challenge
     */
    generateRegistrationOptions: async (user, rpName = "VegieMart") => {
        // Generate a random challenge
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);

        // Generate a user ID (handle) if not exists
        let userId = user.id;
        if (!userId) {
            userId = crypto.randomUUID();
        }

        const options = {
            challenge: challenge,
            rp: {
                name: rpName,
                id: window.location.hostname // Must be current domain
            },
            user: {
                id: new TextEncoder().encode(userId),
                name: user.phone,
                displayName: user.name || user.phone
            },
            pubKeyCredParams: [
                { type: "public-key", alg: -7 }, // ES256
                { type: "public-key", alg: -257 } // RS256
            ],
            authenticatorSelection: {
                authenticatorAttachment: "platform", // Use built-in sensor (TouchID/FaceID)
                userVerification: "required", // Require biometric check
                requireResidentKey: false
            },
            timeout: 60000,
            attestation: "direct" // In prod usually 'none' for privacy unless needed
        };

        return { options, challenge: arrayBufferToBase64(challenge), userId };
    },

    /**
     * 2. Verify Registration Response
     * Corresponds to: POST /auth/webauthn/register/verify
     */
    verifyRegistration: async (credential, user, challengeBase64) => {
        try {
            // In a real backend, we would:
            // 1. Verify challenge matches
            // 2. Verify origin matches
            // 3. Verify signature using attestation object
            // 4. Store credentialId and publicKey

            // Here we verify simply and store mock data
            const credentialId = credential.id;

            // Store mapping: Phone -> UserID & CredentialID
            const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '{}');
            users[user.phone] = {
                ...user,
                credentialIds: [...(users[user.phone]?.credentialIds || []), credentialId]
            };

            // Store credential metadata (mock)
            const credentials = JSON.parse(localStorage.getItem(STORAGE_KEY_CREDENTIALS) || '{}');
            credentials[credentialId] = {
                userId: user.id || user.phone, // Simplified
                publicKey: 'mock_public_key_' + Date.now(),
                counter: 0
            };

            localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
            localStorage.setItem(STORAGE_KEY_CREDENTIALS, JSON.stringify(credentials));

            return { success: true };

        } catch (error) {
            console.error("Verification failed", error);
            throw new Error("Registration verification failed");
        }
    },


    // --- Authentication (Login) Flow ---

    /**
     * 1. Generate Authentication Options
     * Corresponds to: GET /auth/webauthn/login/challenge
     */
    generateAuthenticationOptions: async (phone) => {
        // Retrieve internal user ID from phone
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '{}');
        const user = users[phone];

        if (!user) {
            throw new Error("User not found via WebAuthn record");
        }

        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);

        const allowCredentials = user.credentialIds.map(id => ({
            id: base64ToArrayBuffer(id), // Helper needed? ID is usually base64url or hex
            type: 'public-key',
            // transports: ['internal']
        }));

        // NOTE: Credential ID from browser is base64url encoded usually. 
        // For simplicity in this mock, we might need to handle encoding carefully.
        // Let's assume the ID stored was clean.

        return {
            challenge: challenge,
            rpId: window.location.hostname,
            allowCredentials: [], // Allow any linked to this RP if empty, or specific
            // specific:
            // allowCredentials:  ... (if implementing detailed matching)
            // For "Usernameless" flow (resident key), allowCredentials can be empty.
            // For specified user (phone known), we should filter.

            // Simplified for this mock: allow user agent to find credentials for this RP
            userVerification: "required",
            timeout: 60000
        };
    },

    /**
     * 2. Verify Authentication Response
     * Corresponds to: POST /auth/webauthn/login/verify
     */
    verifyAuthentication: async (credential, phone) => {
        // Verify challenge, signature, etc.
        // Mock: just check if credential.id exists in our store
        const credentials = JSON.parse(localStorage.getItem(STORAGE_KEY_CREDENTIALS) || '{}');
        const storedCred = credentials[credential.id];

        if (!storedCred) {
            console.warn("Credential not found on server (mock)", credential.id);
            // In real WebAuthn, if we didn't filter allowCredentials, we check if this cred belongs to user.
        }

        // Return the user data
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '{}');
        return users[phone];
    },
    /**
     * Helper: Check if user exists by phone
     */
    getUser: (phone) => {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '{}');
        return users[phone] || null;
    }
};

// --- Helpers ---

// WebAuthn requires ArrayBuffers, JSON uses Base64. Helpers to convert.
export function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

export function base64ToArrayBuffer(base64) {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
}

// Utility to convert Base64URL to Base64 (if needed, WebAuthn spec uses Base64URL)
export function base64UrlToBase64(input) {
    input = input
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    const pad = input.length % 4;
    if (pad) {
        if (pad === 1) { throw new Error('InvalidLengthError: Input base64url string is the wrong length to determine padding'); }
        input += new Array(5 - pad).join('=');
    }
    return input;
}
