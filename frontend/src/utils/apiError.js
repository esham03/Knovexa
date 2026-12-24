/**
 * Normalizes Axios/network errors into a consistent UI-friendly shape
 * matching KnowSphere's /api/v1/ error envelope contract.
 */
export function normalizeApiError(error) {
  if (!error) {
    return {
      status: 0,
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred.',
      details: null,
      isNetworkError: false,
    }
  }

  if (error.response) {
    const { status, data } = error.response
    const envelope = data?.error || data || {}
    return {
      status,
      code: envelope.code || `HTTP_${status}`,
      message:
        envelope.message ||
        envelope.detail ||
        (status === 401
          ? 'Your session has expired or you are not signed in.'
          : status === 403
            ? 'You do not have permission to perform this action.'
            : status === 404
              ? 'The requested resource was not found.'
              : 'Request failed. Please try again.'),
      details: envelope.details || null,
      isNetworkError: false,
    }
  }

  if (error.code === 'ECONNABORTED') {
    return {
      status: 0,
      code: 'TIMEOUT',
      message: 'The request timed out. Please check your connection and retry.',
      details: null,
      isNetworkError: true,
    }
  }

  return {
    status: 0,
    code: 'NETWORK_ERROR',
    message: 'Unable to reach the KnowSphere server. Please verify your connection.',
    details: null,
    isNetworkError: true,
  }
}
