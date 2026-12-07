import { config } from '@core/config/env';

/**
 * Safety net: stops anyone pointing a load run at a system they do not own.
 *  - Hosts listed in PERF_ALLOWED_HOSTS may use any size.
 *  - Every other host is limited to small smoke runs (PERF_SAFE_MAX_USERS / PERF_SAFE_MAX_REQUESTS).
 * Only add a host to PERF_ALLOWED_HOSTS if you own it or have written permission to load test it.
 */
export const PerfGuard = {
  assertAllowed(targetUrl: string, users: number, totalRequests: number) {
    const host = new URL(targetUrl).hostname;
    if (config.perf.allowedHosts.includes(host)) return;

    const { safeMaxUsers, safeMaxRequests } = config.perf;
    if (users > safeMaxUsers || totalRequests > safeMaxRequests) {
      throw new Error(
        `Load run blocked: ${users} users / ${totalRequests} requests against "${host}" exceeds the safe limit ` +
          `(${safeMaxUsers} users / ${safeMaxRequests} requests) for hosts not in PERF_ALLOWED_HOSTS. ` +
          `Only add hosts you own or have permission to load test.`,
      );
    }
  },
};
