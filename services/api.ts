/**
 * API Service Layer — Barrel Re-export
 *
 * This file re-exports all domain-specific API modules for backward
 * compatibility. Existing imports like:
 *
 *   import { orderApi, productApi } from '../../services/api';
 *
 * continue to work unchanged. Each namespace is now implemented in
 * its own file for better maintainability:
 *
 *   authApi          → ./authApi.ts
 *   productApi       → ./productApi.ts
 *   orderApi         → ./orderApi.ts
 *   notificationApi  → ./notificationApi.ts
 *   stockApi         → ./stockApi.ts
 *   rewardsApi       → ./rewardsApi.ts
 *   userApi          → ./userApi.ts
 *   chatApi          → ./chatApi.ts
 *
 * Shared key-mapping utilities live in ./profileMapper.ts
 */

export { authApi } from './authApi';
export { productApi } from './productApi';
export { orderApi } from './orderApi';
export { notificationApi } from './notificationApi';
export { stockApi } from './stockApi';
export { rewardsApi } from './rewardsApi';
export { userApi } from './userApi';
export { chatApi } from './chatApi';
