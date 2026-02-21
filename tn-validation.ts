
import { TNAccount, IOSAccount, AndroidAccount, AccountStatus } from '../types/tn-account';

export const validateAccountStatus = async (account: TNAccount): Promise<{ status: AccountStatus; error?: string }> => {
  // Mock async validation
  await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 200));

  if (account.platform === 'android') {
    const android = account as AndroidAccount;
    if (!android.token || !android.sessionId) {
      return { status: 'INVALID', error: 'Missing token or sessionId' };
    }
  } else {
    const ios = account as IOSAccount;
    if (!ios.cookie || !ios.clientId) {
      return { status: 'INVALID', error: 'Missing cookie or clientId' };
    }
  }

  const rand = Math.random();
  if (rand < 0.9) return { status: 'VALID' }; // Higher success rate for demo
  if (rand < 0.95) return { status: 'NETWORK_ERROR', error: 'Network timeout' };
  return { status: 'INVALID', error: 'Credential verification failed' };
};

export const validateBaseFields = (acc: TNAccount): string[] => {
  const errs: string[] = [];
  
  // Strict Required Fields (Business Logic)
  // Email/Username/Password/Phone (Frontend Validation)
  if (!acc.username?.trim()) errs.push('username required');
  if (!acc.password?.trim()) errs.push('password required');
  // phone is optional in interface but "if your business requires phone" -> let's assume warning or lenient for now,
  // or based on user input: "email / username / password / phone ... checking".
  // But wait, user said "Frontend validation only checks email / username / password / phone".
  // The REST (clientId, token, signature...) are "Server strong validation".
  // SO: We should relax the frontend check for the "Server strong" fields to avoid blocking import 
  // if the user intends to rely on server error, OR we enforce them here to save server roundtrip.
  // User says: "If you don't provide, server returns Missing required parameter".
  // AND "Optional fields ... can be omitted ... server will use default values".
  //
  // Let's implement the "Server Strong Validation" fields as REQUIRED here to be helpful (fail fast),
  // but allow the "Optional" fields to be missing.

  // Required Server Fields (Must have)
  if (!acc.clientId?.trim()) errs.push('clientId required');
  if (!acc.token?.trim() && !acc.cookie?.trim()) errs.push('token required'); // "token" in JSON list
  if (!acc.signature?.trim()) errs.push('signature required');
  
  // Optional Fields with Defaults (Server handles these, so we can skip or warn)
  // brand, language, appVersion, model, osVersion, sessionId, time -> Optional
  // "Omitting them ... server will use default values"
  
  // Platform specific logic
  if (acc.platform === 'android') {
    // Android specific required? 
    // User list: "brand (Android) ... Optional"
    // "uuid ... Server strong validation" -> Required
    // "vid ... Server strong validation" -> Required
    // "fp ... Server strong validation" -> Required
    if (!acc.uuid?.trim()) errs.push('uuid required');
    if (!acc.vid?.trim()) errs.push('vid required');
    if (!acc.fp?.trim()) errs.push('fp required');
    // sessionId is Optional per user text ("sessionId ... can be omitted")
  } 
  
  return errs;
};

export const parseCSV = (text: string, defaultPlatform: 'ios' | 'android' | 'web' = 'android'): TNAccount[] => {
  const lines = text.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  // Normalize headers: remove quotes, trim, lowercase
  const header = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  
  return lines.slice(1).map((line, idx) => {
    // Handle CSV parsing with quotes potentially containing commas? 
    // For now, simple split is used in original code, we keep it simple unless complex regex needed.
    const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    const obj: any = {};
    header.forEach((key, i) => {
        // Map common variations if needed, or stick to strict names
        obj[key] = cols[i] ?? '';
    });

    const createdAt = new Date().toISOString();
    const platform = (obj.platform || defaultPlatform).toLowerCase();
    const id = `${platform}-${obj.username}-${Date.now()}-${idx}`;
    
    // Construct base object with common fields
    const base: any = {
        id,
        platform,
        username: obj.username,
        password: obj.password,
        email: obj.email,
        phone: obj.phone,
        priority: obj.priority ? Number(obj.priority) : 1,
        region: obj.region || 'CN',
        created_at: createdAt,
        status: 'PENDING',
        isValid: false,
        
        // Common required fields
        clientId: obj.clientId,
        token: obj.token,
        signature: obj.signature,
        appVersion: obj.appVersion,
        userAgent: obj.userAgent,
        osVersion: obj.osVersion,
        model: obj.model,
        uuid: obj.uuid,
        vid: obj.vid,
        language: obj.language,
    };

    if (platform === 'android') {
        return {
            ...base,
            brand: obj.brand,
            sessionId: obj.sessionId,
            fp: obj.fp,
            time: obj.time,
            type: 'android'
        } as AndroidAccount;
    } else if (platform === 'ios') {
        return {
            ...base,
            cookie: obj.cookie,
            x_px_authorization: obj.x_px_authorization,
            x_px_device_fp: obj.x_px_device_fp,
            x_px_device_model: obj.x_px_device_model,
            x_px_os: obj.x_px_os,
            x_px_os_version: obj.x_px_os_version,
            x_px_uuid: obj.x_px_uuid,
            x_px_vid: obj.x_px_vid,
            x_tn_integrity_session: obj.x_tn_integrity_session,
        } as IOSAccount;
    } else {
        return {
            ...base,
            cookie: obj.cookie
        } as any; // WebAccount
    }
  });
};

export const parseJSON = (obj: any): TNAccount[] => {
  if (!Array.isArray(obj)) return [];
  return obj.map((raw, idx) => {
    const createdAt = new Date().toISOString();
    // Detect platform if not provided
    let platform = raw.platform;
    if (!platform) {
        platform = ('brand' in raw || 'fp' in raw) ? 'android' : 'ios';
    }
    platform = platform.toLowerCase();

    const id = `${platform}-${raw.username}-${Date.now()}-${idx}`;
    
    const base: any = {
        id,
        platform,
        priority: 1,
        region: 'CN',
        created_at: createdAt,
        status: 'PENDING',
        isValid: false,
        ...raw // Auto-spread all fields
    };
    
    return base as TNAccount;
  });
};
